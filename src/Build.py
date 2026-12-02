# Builds style.css: the whole site + Studio stylesheet, with every SVG artwork defined ONCE as a CSS variable.
def esc(s): return s.replace('#', '%23')
DARK = '#3a0a14'

def temple():
    TIERS = [(292,252,105,96),(252,230,93,84),(230,208,81,72),(208,186,69,60),(186,164,57,48),(164,142,45,36),(142,120,33,24),(120,98,21,12)]
    WINS = [(236,[524,560,596,632,668]),(214,[542,578,614,650]),(192,[560,596,632]),(170,[560,596,632]),(148,[578,614]),(126,[596]),(104,[596])]
    PALMS = [(120,138,102,123.6,197),(205,191,142,202.2,217),(300,310,172,302,232),(900,890,167,898,229.5),(995,1011,117,998.2,204.5),(1085,1071,152,1082.2,222),(1165,1175,102,1167,197)]
    FR = [(-32,-30,-61,9),(-26,-42,-51,-7),(-16,-52,-31,-19),(-3,-56,-5,-24),(11,-54,21,-22),(23,-47,44,-12),(30,-35,58,2)]
    g = "M0 300V284Q200 262 420 282T800 278T1200 282V300Z"
    tiers = ''.join(f"M{600-a} {ya}L{600+a} {ya}L{600+b} {yb}L{600-b} {yb}Z" for ya,yb,a,b in TIERS)
    ledges = ''.join(f"M{600-a-3} {ya-3}h{2*a+6}v4h-{2*a+6}z" for ya,yb,a,b in TIERS)
    win = ''.join(f"M{x} {y}h8v10h-8z" for y,xs in WINS for x in xs)
    trunks = ''.join(f"M{bx} 292Q{cx} {cy} {tx} {ty}" for bx,tx,ty,cx,cy in PALMS)
    fronds = ''.join(f"M{tx} {ty}q{qx} {qy} {ex} {ey}" for bx,tx,ty,cx,cy in PALMS for qx,qy,ex,ey in FR)
    nuts = ''.join(f"<circle cx='{tx-5}' cy='{ty+7}' r='5'/><circle cx='{tx+6}' cy='{ty+8}' r='5'/>" for bx,tx,ty,cx,cy in PALMS)
    s = (f"<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='300' viewBox='0 0 1200 300'>"
         f"<g fill='{DARK}'><path d='{g}{tiers}{ledges}'/><rect x='595' y='84' width='10' height='14'/><ellipse cx='600' cy='78' rx='9' ry='11'/><rect x='598.5' y='54' width='3' height='24'/>{nuts}</g>"
         f"<g fill='none' stroke='{DARK}' stroke-linecap='round'><path stroke-width='8' d='{trunks}'/><path stroke-width='5' d='{fronds}'/></g>"
         f"<path fill='#ffbf4d' fill-opacity='.85' d='{win}'/><path fill='#ffbf4d' fill-opacity='.9' d='M585 292V262Q600 240 615 262V292Z'/></svg>")
    return esc(s)

def garland():
    cols = ['#f59e0b','#ea580c','#fbbf24','#f97316']
    circles = ''; dots = ''
    for j in range(15):
        t = j/14; x = round(180*t,1); y = round(8 + 2*t*(1-t)*92,1)
        circles += f"<circle cx='{x}' cy='{y}' r='7.5' fill='{cols[j%4]}'/>"
        dots += f"<circle cx='{x}' cy='{y}' r='3'/>"
    s = ("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='70' viewBox='0 0 180 70'><path d='M0 8Q90 100 180 8' stroke='#a9741a' stroke-width='2' fill='none'/>"
         f"{circles}<g fill='#b91c1c' fill-opacity='.75'>{dots}</g></svg>")
    return esc(s)

def leaf():
    s = ("<svg xmlns='http://www.w3.org/2000/svg' width='64' height='120' viewBox='0 0 64 120'><path d='M0 6H64' stroke='#a9741a' stroke-width='3'/>"
         "<path d='M32 8C12 32 14 72 32 104C50 72 52 32 32 8Z' fill='#2f7d32'/><path d='M32 12V98' stroke='#1c5a22' stroke-width='1.6'/><path d='M32 8C20 30 20 66 32 96' stroke='#4fa24f' stroke-width='1.2' fill='none'/>"
         "<circle cx='0' cy='16' r='8' fill='#f59e0b'/><circle cx='0' cy='16' r='3.5' fill='#c2410c'/><circle cx='64' cy='16' r='8' fill='#f59e0b'/><circle cx='64' cy='16' r='3.5' fill='#c2410c'/></svg>")
    return esc(s)

def rangoli():
    rings = [(8,238,16,34,'#9b1230'),(16,182,14,32,'#b8801a'),(24,110,12,34,'#9b1230'),(32,48,9,26,'#b8801a')]
    defs = ''.join(f"<ellipse id='p{i}' cx='300' cy='{cy}' rx='{rx}' ry='{ry}'/>" for i,(n,cy,rx,ry,c) in enumerate(rings))
    body = ''
    for i,(n,cy,rx,ry,c) in enumerate(rings):
        uses = ''.join(f"<use href='#p{i}' transform='rotate({round(k*360/n,1)} 300 300)'/>" for k in range(n))
        body += f"<g fill='none' stroke='{c}' stroke-opacity='.55' stroke-width='1.4'>{uses}</g>"
    circ = ''.join(f"<circle cx='300' cy='300' r='{r}' stroke='{c}' stroke-width='{w}'/>" for r,c,w in [(285,'#b8801a',2),(268,'#9b1230',1.2),(230,'#b8801a',1.5),(150,'#9b1230',1.2),(86,'#b8801a',1.5),(40,'#9b1230',1.2)])
    s = (f"<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'><defs>{defs}</defs>"
         f"<g fill='none' stroke-opacity='.5'>{circ}</g>{body}"
         f"<circle cx='300' cy='300' r='276' fill='none' stroke='#b8801a' stroke-opacity='.65' stroke-width='4.4' stroke-linecap='round' stroke-dasharray='0 36.13'/></svg>")
    return esc(s)

assets = {'temple': temple(), 'garland': garland(), 'leaf': leaf(), 'rangoli': rangoli()}
import json
json.dump(assets, open('/tmp/assets.json','w'))
tpl = open('/mnt/user-data/outputs/style/style.template.css').read()
for k,v in assets.items():
    tpl = tpl.replace(f'__{k.upper()}__', f'url("data:image/svg+xml;utf8,{v}")')
open('/mnt/user-data/outputs/style/style.css','w').write(tpl)
print({k: len(v) for k,v in assets.items()}, 'css bytes', len(tpl))