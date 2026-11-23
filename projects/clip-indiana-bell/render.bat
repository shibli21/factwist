@echo off
cd /d "%~dp0"
call bun install
call bunx remotion render src/index.jsx Clip out/clip-silent.mp4 --gl=angle --concurrency=4 --image-format=jpeg --jpeg-quality=92 --crf=17
pause
