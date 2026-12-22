#!/bin/sh
# Production deploy. ghosted-intern.vercel.app is a project domain, so it follows production automatically.
set -e
vercel --prod --yes 2>&1 | grep -E "Production|Aliased|Error" || true
