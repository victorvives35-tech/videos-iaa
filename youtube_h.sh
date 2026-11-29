#!/bin/sh
# usage: youtube_h.sh <project_dir> <name>
set -e
P=$1; N=$2; B=$P/build; O=$P/output
# horizontal subtitles: same events, new canvas/style
sed -e 's/^PlayResX: 1080/PlayResX: 1920/' -e 's/^PlayResY: 1920/PlayResY: 1080/' \
    -e 's/^Style: Sub,.*/Style: Sub,Anton,78,\&H00FFFFFF,\&H00FFFFFF,\&H00000000,\&H90000000,0,0,0,0,100,100,2,0,1,6,3,2,80,80,70,1/' \
    $B/subs.ass > $B/subs_h.ass
ffmpeg -v error -y -i $B/video_noaudio.mp4 -i $B/mix.wav -filter_complex \
 "[0:v]hqdn3d=3:3:4:4,split[a][b];[a]scale=1920:-2,crop=1920:1080,boxblur=50:3,eq=brightness=-0.28:saturation=0.8[bg];[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,ass=$B/subs_h.ass[v]" \
 -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart $O/${N}_YouTube_1080p.mp4
ffmpeg -v error -y -i $O/${N}_YouTube_1080p.mp4 -c copy -f segment -segment_time 150 -reset_timestamps 1 -movflags +faststart $O/${N}_YouTube_parte%d.mp4
