#!/bin/sh
set -e
cd "$(dirname "$0")"
npm i
node render.js frames 30 0 16.6
ffmpeg -y -v error \
 -i voice.mp3 -i sfx/bgm.mp3 -i sfx/pop.mp3 -i sfx/snap.mp3 -i sfx/whoosh.mp3 -i sfx/fall.mp3 -i sfx/crash.mp3 -filter_complex "
[0]adelay=150|150[v];[1]volume=0.16,afade=t=out:st=14.8:d=1.8[m];[2]asplit=7[p1][p2][p3][p4][p5][p6][p7];
[p1]adelay=1030|1030,volume=0.5[a1];[p2]adelay=2420|2420,volume=0.5[a2];[p3]adelay=3450|3450,volume=0.5[a3];
[p4]adelay=5310|5310,volume=0.5[a4];[p5]adelay=6380|6380,volume=0.5[a5];[p6]adelay=8720|8720,volume=0.5[a6];[p7]adelay=14550|14550,volume=0.6[a7];
[3]adelay=4600|4600,volume=0.55[sn];[4]adelay=5950|5950,volume=0.6[wh];[5]adelay=6350|6350,volume=0.35,afade=t=out:st=10.6:d=0.9[fa];
[6]adelay=11380|11380,volume=0.9[cr];
[v][m][a1][a2][a3][a4][a5][a6][a7][sn][wh][fa][cr]amix=inputs=13:normalize=0,alimiter=limit=0.95,apad,atrim=0:16.6[out]" -map "[out]" -ar 44100 -ac 2 mix.wav
ffmpeg -y -v error -framerate 30 -i frames/f%05d.jpg -i mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest dato_raro_piano.mp4
