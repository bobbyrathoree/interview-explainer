# AWS Cloud Sync Architecture

## Overview

The Interview Explainer runs locally-first with optional AWS cloud sync for backup and multi-device access.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Local Machine                            │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────┐  │
│  │   SQLite    │───▶│  Sync Agent │───▶│   AWS SDK       │  │
│  │   (data/)   │    │  (Go)       │    │   (S3/DynamoDB) │  │
│  └─────────────┘    └─────────────┘    └─────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        AWS Cloud                             │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                    S3 Bucket                         │    │
│  │  interview-explainer-{user-id}/                      │    │
│  │  ├── db/                                            │    │
│  │  │   └── interview-explainer.db.gz  (full backup)   │    │
│  │  ├── screenshots/                                    │    │
│  │  │   └── {uuid}.png                                 │    │
│  │  └── exports/                                        │    │
│  │      └── problems-{date}.json                       │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              DynamoDB (Optional)                     │    │
│  │  For incremental sync / conflict resolution          │    │
│  │  - Table: interview-explainer-sync                   │    │
│  │  - Partition Key: user_id                           │    │
│  │  - Sort Key: entity_type#entity_id                  │    │
│  │  - Attributes: data, version, updated_at            │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Cognito (Authentication)                │    │
│  │  - User Pool for account management                 │    │
│  │  - Identity Pool for AWS credentials                │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Sync Strategy Options

### Option A: Full Database Backup (Simple)
- Periodically upload entire SQLite database to S3
- On restore: download and replace local DB
- Pros: Simple, reliable
- Cons: No incremental sync, large uploads

### Option B: Incremental Sync with DynamoDB (Advanced)
- Track changes locally with version numbers
- Sync only changed records to DynamoDB
- Handle conflicts with last-write-wins or manual resolution
- Pros: Efficient, real-time sync possible
- Cons: More complex

### Recommendation: Start with Option A
For interview prep (single user, occasional sync), full backup is sufficient.

## AWS Resources Required

### S3 Bucket
```terraform
resource "aws_s3_bucket" "interview_explainer" {
  bucket = "interview-explainer-${var.user_id}"
}

resource "aws_s3_bucket_versioning" "enabled" {
  bucket = aws_s3_bucket.interview_explainer.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "cleanup" {
  bucket = aws_s3_bucket.interview_explainer.id

  rule {
    id     = "cleanup-old-versions"
    status = "Enabled"

    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }
}
```

### IAM Policy
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::interview-explainer-*",
        "arn:aws:s3:::interview-explainer-*/*"
      ]
    }
  ]
}
```

## Implementation Plan

### Phase 1: Manual Backup/Restore
1. Add CLI command: `./dev.sh backup` - uploads DB to S3
2. Add CLI command: `./dev.sh restore` - downloads DB from S3
3. User provides AWS credentials via environment variables

### Phase 2: Automatic Sync
1. Background goroutine in backend watches for DB changes
2. Debounced upload (wait 5 minutes of inactivity)
3. Sync on startup (download if cloud is newer)

### Phase 3: Screenshot Storage
1. Upload problem screenshots to S3
2. Store S3 URL in database instead of local path
3. Lazy download on view

## Environment Variables

```bash
# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...

# Or use AWS profile
AWS_PROFILE=interview-explainer

# Sync Configuration
SYNC_ENABLED=true
SYNC_BUCKET=interview-explainer-myuser
SYNC_INTERVAL=300  # seconds
```

## CLI Commands (Future)

```bash
# Manual backup
./dev.sh backup
# Output: Uploaded database to s3://interview-explainer-xxx/db/...

# Manual restore
./dev.sh restore
# Output: Downloaded database from s3://...

# Check sync status
./dev.sh sync-status
# Output: Local: 2024-01-15 10:30, Cloud: 2024-01-15 09:15, Status: Local ahead

# Force sync
./dev.sh sync
# Output: Syncing... Done.
```

## Security Considerations

1. **Encryption**: Enable S3 server-side encryption (SSE-S3 or SSE-KMS)
2. **Access**: Use IAM roles with minimal permissions
3. **Credentials**: Never commit AWS credentials; use env vars or AWS profiles
4. **Data**: No PII in the database (just problems and solutions)

## Cost Estimate

For typical usage (100 problems, 10 screenshots, daily sync):
- S3 Storage: ~$0.02/month (< 100MB)
- S3 Requests: ~$0.01/month
- Data Transfer: Free (within AWS free tier)
- **Total: < $0.05/month**
