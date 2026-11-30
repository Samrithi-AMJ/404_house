#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:8788}"
BASE_URL="${BASE_URL%/}"
FAILED=0

echo "============================================="
echo "The Bolt House - 404 & Health Check"
echo "Target Base URL: ${BASE_URL}"
echo "============================================="

check_status() {
  local path="$1"
  local expected="$2"
  local code
  code=$(curl --noproxy "*" -s -o /dev/null -w "%{http_code}" "${BASE_URL}${path}" || echo "000")
  if [ "$code" = "$expected" ]; then
    echo "  [PASS] ${path} returned HTTP ${code} (expected ${expected})"
  else
    echo "  [FAIL] ${path} returned HTTP ${code} (expected ${expected})"
    FAILED=1
  fi
}

echo "1. Checking Route HTTP Status Codes..."
check_status "/" "200"
check_status "/about/" "200"
check_status "/ghost" "404"
check_status "/deep/lost/page" "404"
check_status "/a/b/c/d/e" "404"
check_status "/weird%20path" "404"
check_status "/ghost/" "404"

echo ""
echo "2. Checking 404 Page Content & Escape Link..."
PAGE_404=$(curl --noproxy "*" -s "${BASE_URL}/ghost" || echo "")

if echo "$PAGE_404" | grep -q 'href="/"'; then
  echo "  [PASS] 404 page contains valid Home escape link href=\"/\""
else
  echo "  [FAIL] 404 page missing Home escape link href=\"/\""
  FAILED=1
fi

if echo "$PAGE_404" | grep -q '404'; then
  echo "  [PASS] 404 page contains visible '404' indicator"
else
  echo "  [FAIL] 404 page missing '404' indicator"
  FAILED=1
fi

echo ""
echo "3. Checking Linked Assets on 404.html..."
# Extract root-relative css and js links
ASSETS=$(echo "$PAGE_404" | grep -oE '(href|src)="/[^"]+\.(css|js)"' | sed -E 's/(href|src)="([^"]+)"/\2/' | sort -u || true)

if [ -z "$ASSETS" ]; then
  echo "  [WARN] No external .css or .js links detected on 404 page."
else
  for asset in $ASSETS; do
    check_status "$asset" "200"
  done
fi

echo ""
echo "4. Checking Attribution & Title Constraints..."
PAGE_INDEX=$(curl --noproxy "*" -s "${BASE_URL}/" || echo "")

# Verify haX.baby credit is present
if echo "$PAGE_404" | grep -q 'haX\.baby'; then
  echo "  [PASS] 404.html contains haX.baby event credit"
else
  echo "  [FAIL] 404.html missing haX.baby event credit"
  FAILED=1
fi

if echo "$PAGE_INDEX" | grep -q 'haX\.baby'; then
  echo "  [PASS] index.html contains haX.baby event credit"
else
  echo "  [FAIL] index.html missing haX.baby event credit"
  FAILED=1
fi

# Verify haX.baby is NOT in title or h1
TITLE_404=$(echo "$PAGE_404" | grep -io '<title>[^<]*</title>' || true)
TITLE_INDEX=$(echo "$PAGE_INDEX" | grep -io '<title>[^<]*</title>' || true)

if echo "$TITLE_404" | grep -qi 'haX\.baby'; then
  echo "  [FAIL] 404.html <title> must NOT contain 'haX.baby' (found: $TITLE_404)"
  FAILED=1
else
  echo "  [PASS] 404.html <title> does not contain 'haX.baby'"
fi

if echo "$TITLE_INDEX" | grep -qi 'haX\.baby'; then
  echo "  [FAIL] index.html <title> must NOT contain 'haX.baby' (found: $TITLE_INDEX)"
  FAILED=1
else
  echo "  [PASS] index.html <title> does not contain 'haX.baby'"
fi

# Verify no external or broken <img> tags
EXTERNAL_IMGS=$(echo "$PAGE_INDEX $PAGE_404" | grep -oE '<img[^>]+src="https?://[^"]+"' || true)
if [ -n "$EXTERNAL_IMGS" ]; then
  echo "  [FAIL] Found external <img> tags: $EXTERNAL_IMGS"
  FAILED=1
else
  echo "  [PASS] Zero external <img> tags found"
fi

echo "============================================="
if [ "$FAILED" -eq 0 ]; then
  echo "ALL GATES PASSED! Entry satisfies 404 verification."
  exit 0
else
  echo "VERIFICATION FAILED! Please inspect errors above."
  exit 1
fi
