#!/bin/sh
# Procedural cartoon SFX (no API credits). Output: sfx/*.wav
cd "$(dirname "$0")/sfx"
A="ffmpeg -y -v error -f lavfi -i"
# slide whistle up / down (with vibrato)
$A "aevalsrc='0.5*sin(2*PI*(300*t+700*t*t/0.8+3*sin(2*PI*9*t)))*min(1,t*20)*min(1,(0.8-t)*8)':d=0.8:s=44100" slide_up.wav
$A "aevalsrc='0.5*sin(2*PI*(1500*t-650*t*t+3*sin(2*PI*8*t)))*min(1,t*20)*min(1,(1.0-t)*6)':d=1.0:s=44100" slide_down.wav
# boing
$A "aevalsrc='0.7*sin(2*PI*(140*t+(9/12)*sin(2*PI*12*t)*exp(-2*t)*12))*exp(-3*t)':d=1.0:s=44100" boing.wav
# bird tweets (dizzy)
$A "aevalsrc='0.25*sin(2*PI*(2600+1400*mod(t*6\,1))*t)*lt(mod(t*6\,1)\,0.55)*min(1,(1.5-t)*3)':d=1.5:s=44100" tweet.wav
# deep slow-motion whoomp
$A "anoisesrc=d=1.2:c=brown:a=0.9,lowpass=f=300,volume='if(lt(t,0.6),t/0.6,(1.2-t)/0.6)':eval=frame" -af "volume=2" whoomp.wav
# low thud
$A "aevalsrc='0.9*sin(2*PI*(90*t-30*t*t))*exp(-7*t)+0.3*(random(0)*2-1)*exp(-40*t)':d=0.6:s=44100" thud.wav
# ding
$A "aevalsrc='0.4*(sin(2*PI*1760*t)+0.5*sin(2*PI*3520*t))*exp(-4*t)':d=1.2:s=44100" ding.wav
# paper rip
$A "anoisesrc=d=0.5:c=white:a=0.8,highpass=f=1500,lowpass=f=6000,volume='0.6+0.4*sin(2*PI*45*t)':eval=frame" -af "afade=t=out:st=0.3:d=0.2" rip.wav
# snow poof
$A "anoisesrc=d=0.7:c=pink:a=0.8,lowpass=f=900" -af "afade=t=in:d=0.03,afade=t=out:st=0.15:d=0.55" poof.wav
# cartoon swing whoosh (fast)
$A "anoisesrc=d=0.45:c=white:a=0.7,bandpass=f=900:w=1.2" -af "afade=t=in:d=0.2,afade=t=out:st=0.25:d=0.2" swing.wav
# coins shower (random metallic pings)
$A "aevalsrc='0.35*sin(2*PI*(3000+1500*sin(floor(t*22)*7.3))*t)*exp(-30*mod(t\,1/22))':d=2.0:s=44100" coins.wav
# jackpot bells
$A "aevalsrc='0.3*(sin(2*PI*1568*t)+sin(2*PI*2093*t))*exp(-6*mod(t\,0.18))':d=1.6:s=44100" jackpot.wav
# slot reels spinning (fast clicks)
$A "aevalsrc='0.5*(random(0)*2-1)*exp(-120*mod(t\,0.045))':d=1.5:s=44100" reels.wav
# stone creak / grind
$A "anoisesrc=d=1.4:c=brown:a=0.9,bandpass=f=220:w=0.6,volume='0.5+0.5*sin(2*PI*7*t)':eval=frame" -af "afade=t=in:d=0.2,afade=t=out:st=1.0:d=0.4" creak.wav
# wooden clack
$A "aevalsrc='0.8*sin(2*PI*900*t)*exp(-60*t)+0.4*(random(0)*2-1)*exp(-90*t)':d=0.3:s=44100" clack.wav
# llama spit "ptui"
$A "aevalsrc='0.8*(random(0)*2-1)*exp(-18*t)*lt(t\,0.25)+0.6*sin(2*PI*(900-1800*t)*t)*exp(-14*t)':d=0.4:s=44100" -af "bandpass=f=1800:w=1.5" spit.wav
# cheek puff / inflate
$A "aevalsrc='0.4*sin(2*PI*(120+500*t*t)*t)*min(1\,t*3)':d=0.9:s=44100" inflate.wav
# bubble wobble
$A "aevalsrc='0.35*sin(2*PI*(320+60*sin(2*PI*6*t))*t)*exp(-0.8*t)':d=1.6:s=44100" bubble.wav
