#!/bin/bash

# Interview Explainer - Development Server
# Usage:
#   ./dev.sh          - Start both servers
#   ./dev.sh backup   - Backup database to AWS S3
#   ./dev.sh restore  - Restore database from AWS S3

set -e

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/web"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# PIDs to track
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down servers...${NC}"

    if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
        echo -e "${BLUE}Stopping backend (PID: $BACKEND_PID)${NC}"
        kill "$BACKEND_PID" 2>/dev/null || true
    fi

    if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
        echo -e "${BLUE}Stopping frontend (PID: $FRONTEND_PID)${NC}"
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi

    # Kill any remaining child processes
    jobs -p | xargs -r kill 2>/dev/null || true

    echo -e "${GREEN}All servers stopped.${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

start_servers() {
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  Interview Explainer - Development Mode${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""

# Check dependencies
echo -e "${BLUE}Checking dependencies...${NC}"

if ! command -v go &> /dev/null; then
    echo -e "${RED}Error: Go is not installed${NC}"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    exit 1
fi

# Install frontend dependencies if needed
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd "$FRONTEND_DIR"
    npm install
    cd "$PROJECT_ROOT"
fi

# Download Go dependencies if needed
echo -e "${BLUE}Checking Go dependencies...${NC}"
cd "$BACKEND_DIR"
go mod tidy 2>/dev/null || go mod download
cd "$PROJECT_ROOT"

echo ""
echo -e "${GREEN}Starting servers...${NC}"
echo ""

# Start backend
echo -e "${BLUE}[Backend]${NC} Starting Go server on http://localhost:8080"
cd "$BACKEND_DIR"
go run ./cmd/server &
BACKEND_PID=$!
cd "$PROJECT_ROOT"

# Give backend a moment to start
sleep 2

# Start frontend
echo -e "${BLUE}[Frontend]${NC} Starting Next.js on http://localhost:3000"
cd "$FRONTEND_DIR"
npm run dev &
FRONTEND_PID=$!
cd "$PROJECT_ROOT"

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  Servers running!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo -e "  ${BLUE}Frontend:${NC}  http://localhost:3000"
echo -e "  ${BLUE}Backend:${NC}   http://localhost:8080"
echo -e "  ${BLUE}Health:${NC}    http://localhost:8080/health"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all servers${NC}"
echo ""

# Wait for either process to exit
wait
}

backup_to_aws() {
    echo -e "${BLUE}Backing up database to AWS S3...${NC}"

    if [ -z "$SYNC_BUCKET" ]; then
        echo -e "${RED}Error: SYNC_BUCKET environment variable not set${NC}"
        echo "Set it with: export SYNC_BUCKET=interview-explainer-yourusername"
        exit 1
    fi

    DB_PATH="$PROJECT_ROOT/data/interview-explainer.db"
    if [ ! -f "$DB_PATH" ]; then
        echo -e "${RED}Error: Database not found at $DB_PATH${NC}"
        exit 1
    fi

    TIMESTAMP=$(date +%Y%m%d-%H%M%S)
    S3_PATH="s3://$SYNC_BUCKET/db/interview-explainer-$TIMESTAMP.db"

    echo -e "${BLUE}Uploading to $S3_PATH${NC}"
    aws s3 cp "$DB_PATH" "$S3_PATH"

    # Also update the "latest" pointer
    aws s3 cp "$DB_PATH" "s3://$SYNC_BUCKET/db/latest.db"

    echo -e "${GREEN}Backup complete!${NC}"
    echo "  Timestamped: $S3_PATH"
    echo "  Latest: s3://$SYNC_BUCKET/db/latest.db"
}

restore_from_aws() {
    echo -e "${BLUE}Restoring database from AWS S3...${NC}"

    if [ -z "$SYNC_BUCKET" ]; then
        echo -e "${RED}Error: SYNC_BUCKET environment variable not set${NC}"
        exit 1
    fi

    DB_PATH="$PROJECT_ROOT/data/interview-explainer.db"
    S3_PATH="s3://$SYNC_BUCKET/db/latest.db"

    # Backup existing database
    if [ -f "$DB_PATH" ]; then
        BACKUP_PATH="$DB_PATH.backup-$(date +%Y%m%d-%H%M%S)"
        echo -e "${YELLOW}Backing up existing database to $BACKUP_PATH${NC}"
        cp "$DB_PATH" "$BACKUP_PATH"
    fi

    mkdir -p "$PROJECT_ROOT/data"

    echo -e "${BLUE}Downloading from $S3_PATH${NC}"
    aws s3 cp "$S3_PATH" "$DB_PATH"

    echo -e "${GREEN}Restore complete!${NC}"
}

# Command routing
case "${1:-}" in
    backup)
        backup_to_aws
        ;;
    restore)
        restore_from_aws
        ;;
    *)
        start_servers
        ;;
esac
