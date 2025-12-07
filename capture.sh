#!/bin/bash

# Visual Capture for AI Agents
#
# Each agent uses a unique SESSION_ID to isolate their screenshots.
# Screenshots go to: web/screenshots/<SESSION_ID>/
#
# Usage:
#   SESSION_ID=agent123 ./capture.sh /problem/leetcode-207 detail-view
#
# The agent can then read: web/screenshots/agent123/detail-view.png

set -e

SESSION_ID="${SESSION_ID:-default}"
URL="${1:-/}"
NAME="${2:-screenshot}"

cd "$(dirname "$0")/web"

# Install deps if needed
if [ ! -d "node_modules/@playwright" ]; then
    echo "Installing Playwright..."
    npm install -D @playwright/test tsx
    npx playwright install chromium --with-deps 2>/dev/null || npx playwright install chromium
fi

# Run capture
npx tsx tests/capture.ts "$SESSION_ID" "$URL" "$NAME"

echo ""
echo "Screenshot path for agent to read:"
echo "  $(pwd)/screenshots/${SESSION_ID}/${NAME}.png"
