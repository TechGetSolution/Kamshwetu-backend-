#!/bin/bash
# KaamSetu Prayagraj — Backend setup (Linux/Mac)
cd "$(dirname "$0")" || exit 1
echo "KaamSetu Backend setup ho raha hai..."
if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js nahi mila. Pehle https://nodejs.org se install karo."
  exit 1
fi
npm install || { echo "[ERROR] npm install fail hua. Internet check karo."; exit 1; }
echo "Backend start: http://localhost:4100/health  |  Demo OTP: 123456  |  Band: Ctrl+C"
npm start
