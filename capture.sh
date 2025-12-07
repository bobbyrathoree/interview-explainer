#!/bin/bash

# Visual Capture Script for AI Agents
# Usage:
#   ./capture.sh              - Capture all pages
#   ./capture.sh /some/path   - Capture specific URL
#   ./capture.sh component    - Capture individual components

set -e

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
WEB_DIR="$PROJECT_ROOT/web"
SCREENSHOTS_DIR="$WEB_DIR/screenshots"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

cd "$WEB_DIR"

# Ensure Playwright is installed
if [ ! -d "node_modules/@playwright" ]; then
    echo -e "${YELLOW}Installing Playwright...${NC}"
    npm install -D @playwright/test
    npx playwright install chromium
fi

case "${1:-all}" in
    all)
        echo -e "${BLUE}Capturing all pages...${NC}"
        npx playwright test visual-capture --reporter=list
        ;;
    component|components)
        echo -e "${BLUE}Capturing components...${NC}"
        npx playwright test component-captures --reporter=list
        ;;
    /*)
        echo -e "${BLUE}Capturing URL: $1${NC}"
        CAPTURE_URL="$1" CAPTURE_NAME="custom-$(date +%H%M%S).png" npx playwright test capture-url --reporter=list
        ;;
    *)
        echo "Usage:"
        echo "  ./capture.sh              - Capture all pages"
        echo "  ./capture.sh /some/path   - Capture specific URL"
        echo "  ./capture.sh component    - Capture individual components"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}Screenshots saved to:${NC}"
ls -la "$SCREENSHOTS_DIR"/*.png 2>/dev/null || echo "  (no screenshots in root)"
ls -la "$SCREENSHOTS_DIR"/components/*.png 2>/dev/null || echo "  (no component screenshots)"

echo ""
echo -e "${GREEN}Agent can now view these with: Read tool on the PNG files${NC}"
echo "Example paths:"
find "$SCREENSHOTS_DIR" -name "*.png" -type f 2>/dev/null | head -5
