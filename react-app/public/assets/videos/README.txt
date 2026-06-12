PICK & WEAR — HERO VIDEO
========================

The homepage hero (<video id="heroVideo">) loads these two files from THIS folder:

    assets/videos/hero-animation.webm   (preferred — smaller, modern browsers)
    assets/videos/hero-animation.mp4    (fallback — Safari / older browsers)

Until both files exist, the hero automatically shows the static fallback
image (assets/images/hero-fallback.jpg, or the logo if that is missing).
Nothing looks broken in the meantime.

----------------------------------------------------------------------
HOW TO BUILD THE COMBINED VIDEO FROM YOUR 3 JPG FRAME FOLDERS
----------------------------------------------------------------------
You have three frame folders:
    F:\ezgif-50e1cb39405b122a-jpg   -> animation 1
    F:\ezgif-8778eb01e2413ace-jpg   -> animation 2
    F:\ezgif-83414f44e2b5e23d-jpg   -> animation 3

Install ffmpeg first (Windows):  winget install Gyan.FFmpeg
(Then open a NEW terminal so ffmpeg is on PATH.)

STEP 1 — Make a list file that plays the three folders back-to-back.
Frames must be named in order inside each folder (e.g. frame-001.jpg ...).
If they are, you can encode each folder to a clip, then join. Easiest path:

  # 1) Encode each folder to an intermediate clip at 25 fps
  ffmpeg -framerate 25 -pattern_type glob -i "F:\ezgif-50e1cb39405b122a-jpg\*.jpg" -c:v libx264 -pix_fmt yuv420p clip1.mp4
  ffmpeg -framerate 25 -pattern_type glob -i "F:\ezgif-8778eb01e2413ace-jpg\*.jpg" -c:v libx264 -pix_fmt yuv420p clip2.mp4
  ffmpeg -framerate 25 -pattern_type glob -i "F:\ezgif-83414f44e2b5e23d-jpg\*.jpg" -c:v libx264 -pix_fmt yuv420p clip3.mp4

  # 2) Join them (create concat.txt with the three lines below, then run concat)
  #    concat.txt:
  #      file 'clip1.mp4'
  #      file 'clip2.mp4'
  #      file 'clip3.mp4'
  ffmpeg -f concat -safe 0 -i concat.txt -c copy combined.mp4

STEP 2 — Produce the two web-optimized, compressed outputs (square-ish hero):
  # MP4 (H.264) — capped to 720px tall, no audio, web-faststart
  ffmpeg -i combined.mp4 -vf "scale=-2:720" -an -c:v libx264 -crf 26 -preset slower -movflags +faststart hero-animation.mp4

  # WebM (VP9) — usually 30-50% smaller than the mp4
  ffmpeg -i combined.mp4 -vf "scale=-2:720" -an -c:v libvpx-vp9 -b:v 0 -crf 34 hero-animation.webm

STEP 3 — Grab a poster / fallback frame (1 second in):
  ffmpeg -i combined.mp4 -ss 00:00:01 -vframes 1 -q:v 3 ..\images\hero-fallback.jpg

STEP 4 — Move hero-animation.webm and hero-animation.mp4 into THIS folder.
Target size: keep each file under ~2-3 MB for fast mobile loading.

That's it — refresh the homepage and the hero plays the combined animation,
looping smoothly, with the fallback image if anything fails to load.
