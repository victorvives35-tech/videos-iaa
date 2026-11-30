"""Uso: python preview.py <historia> t1 t2 ... -> PNGs en output/preview/"""
import importlib, os, sys
from engine.anim import render
name = sys.argv[1]
m = importlib.import_module(name if "." in name else f"stories.{name}")
os.makedirs("output/preview", exist_ok=True)
ts = [float(x) for x in sys.argv[2:]]
for p in render(m.draw, m.DURATION, f"output/preview/{name.split('.')[-1]}", preview=ts):
    print(p)
