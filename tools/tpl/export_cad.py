# 由 defs.py 的格局資料產生 jiujujia/tplcad.js：擺擺看與公版大卡的互動 3D（cad3d.js）讀這份
# 長輩家（A）沿用 cad.js，不在這裡；其他公版、透天三層各樓層（G1～G3）都在這裡。
# 用法：cd tools/tpl && python3 export_cad.py
import json, re, os, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
cwd = os.getcwd(); os.chdir(tempfile.mkdtemp())  # defs.py 會在目前資料夾寫 SVG，不弄髒 repo
import defs, gen
os.chdir(cwd)
src = open(os.path.join(here, 'blender_layout.py'), encoding='utf-8').read()
NL = eval(re.search(r"^NL=(\{.*\})$", src, re.M).group(1))
NAME = {'tile': '止滑磚', 'wood': '木地板'}
H = {'bed': 450, 'stand': 550, 'ward': 2100, 'basin': 850, 'toilet': 750, 'shower': 0, 'washer': 850, 'counter': 900, 'sink': 900, 'stove': 900,
     'fridge': 1700, 'sofa': 800, 'tv': 500, 'table': 420, 'chair': 450, 'shoe': 1000, 'desk': 740, 'altar': 900, 'stairs': 3200, 'scooter': 1000,
     'rail': 1000, 'shutter': 1100, 'thresh': 20, 'rug': 8}
out = {}
for k, v in defs.P.items():
    if k == 'A': continue
    gen.plan(v); L = gen.LAST
    X0, Y0, X1, Y1 = L['X']
    def rname(r):  # 依房間裡的家具推房名（格局資料沒有房名）
        x, y, w, h, fin = r; ks = {f[0] for f in v['furn'] if x <= f[1] + f[3] / 2 <= x + w and y <= f[2] + f[4] / 2 <= y + h}
        for keys, n in [({'toilet', 'shower'}, '浴室'), ({'bed'}, '臥室'), ({'stove', 'sink', 'counter', 'fridge'}, '廚房'), ({'altar'}, '神明廳'), ({'sofa', 'tv'}, '客廳'), ({'table', 'chair'}, '餐廳'),
                        ({'stairs'}, '樓梯間'), ({'scooter', 'shutter'}, '前院'), ({'washer'}, '陽台'), ({'rail'}, '陽台'), ({'shoe'}, '玄關')]:
            if ks & keys: return n
        return '陽台' if fin == 'tile' else '走道'
    rooms = {f'r{i}': [rname(r), r[0], r[1], r[2], r[3], r[4], 2600] for i, r in enumerate(v['rooms'])}
    tagat = {k: [r[1] + r[3] / 2, r[2] + r[4] / 2] for k, r in rooms.items()}
    elec = [['ceil', r[1] + r[3] / 2, r[2] + r[4] / 2] for r in rooms.values() if r[0] not in ('陽台', '前院')]
    walls = [[p, c, q, c, t, 'rc' if ext else 'brick'] if o == 'h' else [c, p, c, q, t, 'rc' if ext else 'brick'] for o, c, p, q, t, ext in L['walls']]
    wins = [[x1, y1, x2, y2, 150, 'W', '', 900] for x1, y1, x2, y2 in v.get('wins', [])]
    doors = [[list(d['h']), list(d['c']), list(d['o']), d['w'], 'D'] for d in v['doors']]
    furn = [[f[0], f[1], f[2], f[3], f[4], H.get(f[0], 600)] + ([f[5]] if len(f) > 5 else []) for f in v['furn']]
    nl = NL.get(k, [])
    # 12/03 臥室到浴室範圍：夜燈所在的房間＋浴室門口那盞夜燈旁的浴室，取整間房的外框，不從房間中間切開
    near = lambda r, p, d: r[0] - d <= p[0] <= r[0] + r[2] + d and r[1] - d <= p[1] <= r[1] + r[3] + d
    sel = [r for r in v['rooms'] if any(near(r, p, 0) for p in nl)] if nl else []
    if nl:  # 再加上離最後一盞（浴室門口）最近的浴室
        isbath = lambda r: any(f[0] in ('toilet', 'shower') and r[0] <= f[1] + f[3] / 2 <= r[0] + r[2] and r[1] <= f[2] + f[4] / 2 <= r[1] + r[3] for f in v['furn'])
        dist = lambda r, p: ((max(r[0] - p[0], 0, p[0] - r[0] - r[2])) ** 2 + (max(r[1] - p[1], 0, p[1] - r[1] - r[3])) ** 2) ** .5
        baths = sorted([r for r in v['rooms'] if isbath(r)], key=lambda r: dist(r, nl[-1]))
        if baths and dist(baths[0], nl[-1]) <= 1200 and baths[0] not in sel: sel.append(baths[0])
    crop = [min(r[0] for r in sel), min(r[1] for r in sel), max(r[0] + r[2] for r in sel), max(r[1] + r[3] for r in sel)] if sel else [X0, Y0, X1, Y1]
    inter = lambda r: r[1] >= crop[0] - 1 and r[2] >= crop[1] - 1 and r[1] + r[3] <= crop[2] + 1 and r[2] + r[4] <= crop[3] + 1  # 整間在範圍內的房間
    route = [list(p) for p in nl] if nl else []
    out[k] = dict(ROOMS=rooms, WALLS=walls, WINS=wins, DOORS=doors, FURN=furn, NL=nl, X=[X0, Y0, X1, Y1], CROP={'臥室到浴室': crop}, TAGAT=tagat, ELEC=elec,
                  ROUTE={'臥室到浴室': route}, FRB=[kk for kk, r in rooms.items() if inter(r)])
js = '''// 揪居家｜其他格局公版的 3D 模型資料（mm），由 tools/tpl/export_cad.py 從 defs.py 產生，請勿手改
// 長輩家（A）用 cad.js；這裡是子女家（C）、其他公版與透天三層各樓層（G1～G3）。cad3d.js 依 o.tpl 選用。
(function () {
  const D = %s;
  const mk = d => {
    const keys = Object.keys(d.ROOMS), FR = { '臥室到浴室': d.FRB, '全屋': keys };
    const bbox = f => (d.CROP[f] || d.X).slice();
    const nearWall = (x, y) => { let best = [1e9, 'h']; d.WALLS.forEach(([x1, y1, x2, y2, t]) => { const cx = Math.max(Math.min(x, Math.max(x1, x2)), Math.min(x1, x2)), cy = Math.max(Math.min(y, Math.max(y1, y2)), Math.min(y1, y2)), dd = Math.max(0, Math.hypot(x - cx, y - cy) - t / 2); if (dd < best[0]) best = [dd, y1 === y2 ? 'h' : 'v']; }); return best; };
    return Object.assign({}, d, { FR, bbox, nearWall, spec: id => window.JJJCAD.spec(id) });
  };
  const M = {}; Object.keys(D).forEach(k => { M[k] = mk(D[k]); });
  window.JJJTPLCAD = M;
  window.JJJTPLNL = %s; // 揪夜安三盞夜燈：床邊、走道中段、浴室門口

})();
''' % (json.dumps(out, ensure_ascii=False, separators=(',', ':')), json.dumps(NL, separators=(',', ':')))
p = os.path.join(here, '..', '..', 'jiujujia', 'tplcad.js'); open(p, 'w', encoding='utf-8').write(js)
print({k: len(v['WALLS']) for k, v in out.items()}, os.path.getsize(p))
