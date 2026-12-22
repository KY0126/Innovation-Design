# 揪夜安第一批 AR 模型（12/07 S21）：依全國電子官網實品尺寸用程式產生，外觀為示意。
# 產出 jiujujia/models/<id>.glb（Android 實境檢視、3D 商品頁）與 <id>.usdz（iPhone 快速查看）。單位：公尺，Y 朝上，底面貼地。
import trimesh, numpy as np, os, tempfile
from pxr import Usd, UsdGeom, UsdShade, Sdf, Gf, UsdUtils
OUT = os.path.join(os.path.dirname(__file__), '..', 'jiujujia', 'models')
WHITE, WARM, GREY, STEEL, MAT = (0.95, 0.94, 0.92), (1.0, 0.82, 0.45), (0.55, 0.57, 0.6), (0.78, 0.8, 0.82), (0.81, 0.85, 0.82)

def part(mesh, color, emissive=False):
    return (mesh, color, emissive)

def slab(w, h, d, r, x=0, y=0, z=0, n=8):
    """圓角長方板：寬 w、高 h、厚 d（公尺），背面在 z、往前長"""
    t = [(sx * (w / 2 - r) + r * np.cos(a), sy * (h / 2 - r) + r * np.sin(a)) for sx, sy, q in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in np.linspace(q, q + 1, n) * np.pi / 2]
    m = trimesh.PointCloud([(px + x, py + y, pz) for px, py in t for pz in (z, z + d)]).convex_hull; m.unmerge_vertices(); return m

def models():
    # 12/23 S129：尺寸和外型改成現在賣的款式，照 jiujujia/prodspec.js（tests/unit/ar-models.test.mjs 會核對）
    M = {}
    # 感應夜燈（IRIS BSL-SMSP）：17 × 8.6 × 3.2 公分，正面燈板、下方感應器；背面貼牆
    body = slab(0.17, 0.086, 0.029, 0.012, 0, 0.043, 0)
    glow = slab(0.15, 0.048, 0.003, 0.006, 0, 0.054, 0.029)
    dot = slab(0.018, 0.018, 0.002, 0.0089, 0, 0.014, 0.029)
    M['light'] = [part(body, WHITE), part(glow, WARM, True), part(dot, GREY)]
    # 門檻提示燈條（PHILIPS WiZ 燈帶）：剪成門寬 60 公分、寬 1.5 公分、厚 0.4 公分，上面一條暖光
    base = trimesh.creation.box((0.60, 0.003, 0.015)); base.apply_translation((0, 0.0015, 0))
    led = trimesh.creation.box((0.59, 0.001, 0.008)); led.apply_translation((0, 0.0035, 0))
    M['strip'] = [part(base, WHITE), part(led, WARM, True)]
    # 止滑地墊：60 × 40 公分、厚 1 公分
    mat = trimesh.creation.box((0.60, 0.010, 0.40)); mat.apply_translation((0, 0.005, 0))
    M['mat'] = [part(mat, MAT)]
    # 起身扶手（手易坊 壁掛 52 公分）：白色、橫裝，總長 52、高 8、離牆 10 公分，兩端固定座；背面貼牆
    bar = trimesh.creation.capsule(radius=0.016, height=0.488, count=[24, 24]); bar.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, (0, 1, 0))); bar.apply_translation((-bar.centroid[0], 0.04, 0.084))
    M['rail'] = [part(bar, WHITE)]
    for x in (-0.21, 0.21):
        a = trimesh.creation.cylinder(radius=0.012, height=0.076, sections=24); a.apply_translation((x, 0.04, 0.046)); M['rail'].append(part(a, WHITE))
        p = trimesh.creation.cylinder(radius=0.04, height=0.008, sections=40); p.apply_translation((x, 0.04, 0.004)); M['rail'].append(part(p, WHITE))
    return M

def glb(name, parts):
    sc = trimesh.Scene()
    for i, (m, c, e) in enumerate(parts):
        mat = trimesh.visual.material.PBRMaterial(baseColorFactor=[*c, 1.0], metallicFactor=0.6 if c == STEEL else 0.0, roughnessFactor=0.35 if c == STEEL else 0.7, emissiveFactor=list(c) if e else [0, 0, 0])
        m = m.copy(); m.visual = trimesh.visual.TextureVisuals(material=mat); sc.add_geometry(m, node_name=f'{name}_{i}')
    sc.export(os.path.join(OUT, name + '.glb'))

def usdz(name, parts):
    d = tempfile.mkdtemp(); usda = os.path.join(d, name + '.usdc')
    st = Usd.Stage.CreateNew(usda); UsdGeom.SetStageUpAxis(st, UsdGeom.Tokens.y); UsdGeom.SetStageMetersPerUnit(st, 1.0)
    root = UsdGeom.Xform.Define(st, '/' + name); st.SetDefaultPrim(root.GetPrim())
    for i, (m, c, e) in enumerate(parts):
        g = UsdGeom.Mesh.Define(st, f'/{name}/p{i}')
        g.CreatePointsAttr([Gf.Vec3f(*map(float, v)) for v in m.vertices]); g.CreateFaceVertexCountsAttr([3] * len(m.faces)); g.CreateFaceVertexIndicesAttr([int(x) for x in m.faces.flatten()])
        g.CreateSubdivisionSchemeAttr('none')
        mt = UsdShade.Material.Define(st, f'/{name}/m{i}'); sh = UsdShade.Shader.Define(st, f'/{name}/m{i}/s'); sh.CreateIdAttr('UsdPreviewSurface')
        sh.CreateInput('diffuseColor', Sdf.ValueTypeNames.Color3f).Set(Gf.Vec3f(*c)); sh.CreateInput('roughness', Sdf.ValueTypeNames.Float).Set(0.35 if c == STEEL else 0.7)
        sh.CreateInput('metallic', Sdf.ValueTypeNames.Float).Set(0.6 if c == STEEL else 0.0)
        if e: sh.CreateInput('emissiveColor', Sdf.ValueTypeNames.Color3f).Set(Gf.Vec3f(*c))
        mt.CreateSurfaceOutput().ConnectToSource(sh.ConnectableAPI(), 'surface'); UsdShade.MaterialBindingAPI.Apply(g.GetPrim()).Bind(mt)
    st.GetRootLayer().Save()
    UsdUtils.CreateNewARKitUsdzPackage(Sdf.AssetPath(usda), os.path.join(OUT, name + '.usdz'))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, p in models().items(): glb(k, p); usdz(k, p); print(k, 'ok')
