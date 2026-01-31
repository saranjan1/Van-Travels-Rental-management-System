@echo off
echo Starting Car Travels Web App Servers...
echo.

echo Starting Backend Server on port 8010...
cd Backend\Cars
start "Backend Server" cmd /k "npm start"
cd ..\..

echo.
echo Starting Frontend Server on port 3000...
cd Front_end\cartravelsapp
start "Frontend Server" cmd /k "npm start"
cd ..\..

echo.
echo Both servers are starting...
echo Backend: http://localhost:8010
echo Frontend: http://localhost:3000
echo.
pause