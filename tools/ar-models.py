# 揪夜安第一批 AR 模型（12/07 S21）：依全國電子官網實品尺寸用程式產生，外觀為示意。
# 產出 jiujujia/models/<id>.glb（Android 實境檢視、3D 商品頁）與 <id>.usdz（iPhone 快速查看）。單位：公尺，Y 朝上，底面貼地。
import trimesh, numpy as np, os, tempfile
from pxr import Usd, UsdGeom, UsdShade, Sdf, Gf, UsdUtils
OUT = os.path.join(os.path.dirname(__file__), '..', 'jiujujia', 'models')
WHITE, WARM, GREY, STEEL, MAT = (0.95, 0.94, 0.92), (1.0, 0.82, 0.45), (0.55, 0.57, 0.6), (0.78, 0.8, 0.82), (0.42, 0.52, 0.6)

def part(mesh, color, emissive=False):
    return (mesh, color, emissive)

def models():
    M = {}
    # 感應夜燈（米家感應夜燈2）：約 8×8 公分、厚 6.2 公分的圓角方塊＋暖光圓面
    body = trimesh.creation.box((0.08, 0.08, 0.062)); body.apply_translation((0, 0.04, 0))
    glow = trimesh.creation.cylinder(radius=0.03, height=0.004, sections=48); glow.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, (1, 0, 0))); glow.apply_translation((0, 0.04, 0.032))
    M['light'] = [part(body, WHITE), part(glow, WARM, True)]
    # 門檻提示燈條（WiZ 延伸燈帶）：長 30 公分、寬 1 公分、高 0.3 公分，上面一條暖光
    base = trimesh.creation.box((0.30, 0.003, 0.012)); base.apply_translation((0, 0.0015, 0))
    led = trimesh.creation.box((0.29, 0.001, 0.006)); led.apply_translation((0, 0.0035, 0))
    M['strip'] = [part(base, WHITE), part(led, WARM, True)]
    # 止滑地墊（KEYTOSS P5600）：示意 60×40 公分、厚 0.8 公分
    mat = trimesh.creation.box((0.60, 0.008, 0.40)); mat.apply_translation((0, 0.004, 0))
    M['mat'] = [part(mat, MAT)]
    # 起身扶手（手易坊 52cm）：長 52 公分、管徑 3.2 公分，兩端固定座；直立擺放示意牆上高度
    bar = trimesh.creation.cylinder(radius=0.016, height=0.52, sections=32); bar.apply_translation((0, 0.30, 0.06))
    caps = []
    for y in (0.04, 0.56):
        a = trimesh.creation.cylinder(radius=0.012, height=0.06, sections=24); a.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, (1, 0, 0))); a.apply_translation((0, y, 0.03)); caps.append(part(a, STEEL))
        p = trimesh.creation.cylinder(radius=0.035, height=0.01, sections=32); p.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, (1, 0, 0))); p.apply_translation((0, y, 0.005)); caps.append(part(p, STEEL))
    bar2 = trimesh.creation.cylinder(radius=0.016, height=0.52, sections=32); bar2.apply_translation((0, 0.30, 0.06))
    M['rail'] = [part(bar2, STEEL)] + caps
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
