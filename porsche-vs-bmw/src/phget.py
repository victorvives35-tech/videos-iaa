import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
H={'User-Agent':'Mozilla/5.0'}
def g(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H)).read()
def dl(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): open(p,'wb').write(g(u))
jobs=[]
def files(a): return json.loads(g('https://api.polyhaven.com/files/'+a))
for h in ['belfast_sunset_puresky','evening_road_01_puresky','industrial_sunset_02_puresky','kloppenheim_06_puresky','qwantani_dusk_2_puresky','lonely_road_afternoon_puresky','table_mountain_2_puresky','kloppenheim_06','rural_landscape']:
    jobs.append((f'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/{h}.jpg',f'ph/hdr/{h}.jpg'))
for t in ['asphalt_02','asphalt_04','asphalt_track','clean_asphalt','worn_asphalt','withered_grass','leafy_grass','sparse_grass','aerial_grass_rock']:
    try:
        f=files(t)
        for k in f:
            if k in('Diffuse','Rough','nor_gl','Displacement'): 
                x=f[k]['4k' if 'asph' in t else '2k']['jpg']; jobs.append((x['url'],f'ph/tex/{t}/{k}.jpg'))
    except Exception as e: print(t,e)
for m in ['fir_tree_01','pine_tree_01','island_tree_01','island_tree_02','tree_small_02','fir_sapling_medium','grass_medium_01','grass_bermuda_01','shrub_03','concrete_road_barrier']:
    f=files(m); b=f['blend']; r='1k'; x=b[r]['blend']; print(m,x['size']/1e6)
    jobs.append((x['url'],f'ph/mod/{m}/{m}.blend'))
    for p,y in x.get('include',{}).items(): jobs.append((y['url'],f'ph/mod/{m}/{p}'))
def j(a):
    try: dl(*a)
    except Exception as e: print(a,e)
list(ThreadPoolExecutor(12).map(j,jobs))
