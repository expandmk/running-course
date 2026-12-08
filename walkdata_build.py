# walkdata.js 다시 만들기(지도 데이터가 오래되면):
# 1) 아래 Overpass 질의 결과를 area.json으로 저장 (https://overpass-api.de/api/interpreter, POST data=...)
#    [out:json][timeout:170];(way["highway"~"^(footway|pedestrian|path|cycleway|track|steps|living_street|corridor)$"](25.335,51.500,25.425,51.575);way["highway"]["foot"="no"](25.335,51.500,25.425,51.575);way["leisure"~"^(park|garden)$"](25.335,51.500,25.425,51.575);way["natural"="beach"](25.335,51.500,25.425,51.575);way["highway"~"^(trunk|primary|secondary|tertiary)(_link)?$"](25.335,51.500,25.425,51.575););out tags geom;
# 2) python walkdata_build.py area.json walkdata.js
import json,sys,datetime
d=json.load(open(sys.argv[1],encoding='utf-8'))['elements']
P,K,R=[],[],[]
import re
for w in d:
    g=[[round(p['lat'],5),round(p['lon'],5)] for p in w.get('geometry') or [] if p]
    if len(g)<2: continue
    t=w.get('tags',{});h=t.get('highway','')
    if re.match(r'^(trunk|primary|secondary|tertiary)',h) or t.get('foot')=='no': R.append(g)
    elif re.match(r'^(footway|pedestrian|path|cycleway|track|steps|living_street|corridor)$',h): P.append(g)
    elif h: continue
    else: K.append(g)
out={'date':datetime.date.today().isoformat(),'bbox':[25.335,51.500,25.425,51.575],'paths':P,'parks':K,'roads':R}
js='// 펄·카타라·루사일 일대 보행로·공원·큰길(보행 금지 길 포함) — OpenStreetMap, '+out['date']+' 받음. 다시 받으려면 build.py 참고\nwindow.WalkData='+json.dumps(out,separators=(',',':'))+';\n'
open(sys.argv[2],'w',encoding='utf-8').write(js)
print(len(P),len(K),len(R),len(js)//1024,'KB')
