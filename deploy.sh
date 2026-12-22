#!/bin/sh
# Production deploy + keep the public alias pointed at the latest build.
set -e
URL=$(vercel --prod --yes 2>/dev/null | grep -Eo 'https://ghosted-[a-z0-9]+-[a-z0-9-]+\.vercel\.app' | head -1)
echo "deployed: $URL"
vercel alias set "$URL" ghosted-intern.vercel.app
