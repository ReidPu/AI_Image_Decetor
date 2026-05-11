@echo off
chcp 65001 > nul
title AI 图片溯源检测器

echo ================================================
echo   AI 图片溯源检测器 - 正在启动...
echo ================================================
echo.

REM 自动定位本脚本所在目录（即项目根目录）
cd /d "%~dp0"

REM 检查 conda 环境是否存在
set PYTHON=C:\Users\FREEDOM\anaconda3\envs\AI_Decetor\python.exe
if not exist "%PYTHON%" (
    echo [错误] 找不到 conda 环境，请确认路径：
    echo   %PYTHON%
    pause
    exit /b 1
)

REM 检查模型权重是否存在
if not exist "models\model_epoch_*.pth" (
    echo [错误] 找不到模型权重文件，请确认 models\ 目录下有 .pth 文件
    pause
    exit /b 1
)

echo [1/2] 正在启动后端服务器...
start /min "AI检测器后端" "%PYTHON%" "src\server.py"

echo [2/2] 等待模型加载完毕 (约 5 秒)...
timeout /t 5 /nobreak > nul

echo 正在打开浏览器...
start "" "http://127.0.0.1:5000"

echo.
echo ================================================
echo   服务已启动！浏览器将自动打开。
echo   关闭此窗口不会停止服务器。
echo   如需停止服务器，请关闭标题为"AI检测器后端"的窗口。
echo ================================================
timeout /t 3 /nobreak > nul
exit
