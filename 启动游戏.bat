@echo off
chcp 65001 >nul
title 灵迹远征 - 本地开发服务器
cd /d "%~dp0"

if not exist "node_modules\vite\bin\vite.js" (
  echo 正在安装项目依赖，请稍候...
  call npm.cmd install --cache .npm-cache
  if errorlevel 1 goto error
)

echo.
echo ========================================
echo   灵迹远征正在启动
echo   浏览器地址：http://127.0.0.1:5173
echo   请勿关闭此窗口
echo ========================================
echo.

call npm.cmd run dev -- --host 127.0.0.1 --open
if errorlevel 1 goto error
goto end

:error
echo.
echo 启动失败，请检查上方错误信息。
pause

:end
