@echo off
cd /d "%~dp0"
call bun install
call bunx remotion render src/index.jsx Clip out/clip-silent.mp4 --gl=angle --concurrency=4 --image-format=jpeg --jpeg-quality=92 --crf=17
ffmpeg -y -i out/clip-silent.mp4 -i audio/voiceover.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k out/final.mp4
pause
