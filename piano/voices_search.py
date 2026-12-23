import json,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
qs=[dict(language='es',accent=a,gender=g,page_size=12,sort='usage_character_count_1y') for a in ('mexican','colombian','argentine','latin american','venezuelan') for g in ('male','female')]
qs+=[dict(language='es',search=s,page_size=10) for s in ('telenovela','lucha libre','futbol narrador','locutor mexicano exagerado','comediante mexicano')]
def g(q):
    r=urllib.request.Request('https://api.elevenlabs.io/v1/shared-voices?'+urllib.parse.urlencode(q),headers={'xi-api-key':'dummy'})
    try: return q,json.load(urllib.request.urlopen(r,timeout=30)).get('voices',[])
    except Exception as e: return q,str(e)
seen=set()
with ThreadPoolExecutor(5) as ex:
    for q,v in ex.map(g,qs):
        print('##',q.get('accent') or q.get('search'),q.get('gender',''), v if isinstance(v,str) else len(v))
        if isinstance(v,str): continue
        for x in v[:7]:
            if x['voice_id'] in seen: continue
            seen.add(x['voice_id']); print(x['voice_id'],x['name'][:42],'|',x.get('accent'),x.get('age'),x.get('descriptive'),x.get('use_case'),'|',(x.get('description') or '')[:110].replace('\n',' '))
