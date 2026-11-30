#!/bin/bash
# Show the optional $SETTLE token at the bottom of the site (~30 s):
#   scripts/set-ca.sh 0x<token CA> ['$SETTLE'] ['https://<montra page>']
set -e; cd "$(dirname "$0")/.."
CA="$1"; TICKER="${2:-\$SETTLE}"; BUY="$3"
[[ "$CA" =~ ^0x[0-9a-fA-F]{40}$ ]] || { echo "bad CA: $CA"; exit 1; }
[[ "$TICKER" =~ ^\$[A-Z0-9]{2,10}$ ]] || { echo "ticker must look like \$ABC"; exit 1; }
[[ -z "$BUY" || "$BUY" =~ ^https:// ]] || { echo "buy url must be https"; exit 1; }
sed -i "" -E "s|ca:\"[^\"]*\"|ca:\"$CA\"|; s|ticker:\"[^\"]*\"|ticker:\"$TICKER\"|; s|buy:\"[^\"]*\"|buy:\"$BUY\"|" public/config.js
npx wrangler deploy 2>&1 | grep -E "https://|ERROR"
