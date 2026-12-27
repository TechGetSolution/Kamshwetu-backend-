@echo off
REM ============================================================
REM  KaamSetu Prayagraj — Backend setup (Windows)
REM  Pehle computer par Node.js hona chahiye: https://nodejs.org
REM  Agar Windows "Windows protected your PC" dikhaye to:
REM    "More info" par click karo, phir "Run anyway" dabao.
REM  Ye file sirf npm install + server start karti hai.
REM ============================================================
cd /d %~dp0
echo.
echo  KaamSetu Backend setup ho raha hai...
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  [ERROR] Node.js nahi mila. Pehle https://nodejs.org se Node.js install karo,
  echo          phir is file ko dobara chalao.
  pause
  exit /b 1
)
call npm install
if errorlevel 1 (
  echo  [ERROR] npm install fail hua. Internet check karke dobara chalao.
  pause
  exit /b 1
)
echo.
echo  Backend start ho raha hai: http://localhost:4100/health
echo  Demo OTP: 123456
echo  Band karne ke liye is window mein Ctrl+C dabao.
echo.
call npm start
pause
