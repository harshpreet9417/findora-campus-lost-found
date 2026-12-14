@echo off
title MongoDB Community Server (Findora)
echo ====================================================
echo Starting MongoDB Server on localhost:27017...
echo Database Path: D:\MongoDB\data
echo ====================================================
D:\MongoDB\bin\mongod.exe --config D:\MongoDB\mongod.cfg
pause
