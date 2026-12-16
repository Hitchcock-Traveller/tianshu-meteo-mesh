# factory CAD 单体说明

日期：2026-12-16。工具：系统 Python 3.12.10、build123d 0.10.0；模型单位 **mm**，CAD +Z 向上。
场景映射为 `(X,Y,Z)_CAD -> (0.01X,0.01Z,-0.01Y)_scene`，即 100 mm = 1 场景单位，Y 为场景竖轴。
所有尺寸来自 `src/` 中显式数字；STEP 的期望体积/面积/质心由 `cad_common.py` 的尺寸公式独立计算，未读取 CAD 输出充当期望。

## 单体与尺寸

| STEP 单体 | 主要尺寸 / 特征 | 零位与装配假设 |
|---|---|---|
| `conveyor.step` | 1300 mm 长；两根 1300×10×20 侧梁；1240×104×6 皮带；2 个 R5×110 端滚筒、15 个 R3×104 托辊；4 根 16×16×36 支腿和 50×34×4 脚板；90×55×50 电机箱与 R24×24 齿轮箱 | 地面 Z=0，行程 +X，皮带顶面 Z=46；零件作为装配复合体保留，接触/局部搭接不做布尔融合 |
| `workpiece_pod.step` | 64×58×42 壳体，四条竖边 C6 倒角；26×24×6 顶舱盖；R6×8 连接器；侧 LED 条；4 个 R2.2×4 角紧固件；5 片 3×4×24 散热片 | 底面 Z=0，总高 56；运行时底面置于皮带顶面 |
| `robot_arm.step` | R48×12 底座法兰、4 个 R4×8 地脚螺栓、R30×50 立柱；肩关节 Z=68；上臂长 155、前臂长 135，带侧腹板、关节盖、腕部与双夹爪 | STEP 为零位直臂；运行时将 base / upper / fore / gripper 分开实例化，上臂与肘部由既有双连杆解析 IK 驱动 |
| `control_cabinet.step` | 100×74×8 底座、90×64×112 柜体；门、38×2×20 显示屏、5 条通风缝、把手；R4×62 灯杆；三节 R13×16 红/黄/绿灯 | 柜体底面 Z=0，灯塔顶面 Z=222；通风缝为凸起几何条，未做布尔开槽 |

## 独立闭式公式

- 长方体：`V=xyz`，`A=2(xy+xz+yz)`，质心为显式中心。
- 圆柱：`V=πr²h`，`A=2πr(r+h)`；轴向旋转不改变体积/面积。
- 仅四条竖边倒角的壳体：水平截面积 `S=xy-2c²`，周长 `P=2(x+y)-8c+4√2c`，故 `V=Sz`，`A=2S+Pz`。
- 装配体：体积与表面积为各独立零件之和；质心 `COM=Σ(Vi·Ci)/ΣVi`。这与交付的未布尔融合复合体定义一致；接触面的面积也按零件表面积保留。

## 网格导出与缩放

`python _work/models/factory/export_meshes.py` 从同一尺寸源调用 `shape.tessellate(0.8, 0.8)`（0.8 mm / 0.8 rad，用于运行时低多边形实例），把 0.1 mm 量化的 int16 坐标与 uint8 材料索引编成 base64，替换 `_work/themes/factory.html` 的 `@@CAD_MESH_BEGIN@@` / `@@CAD_MESH_END@@` 块。预览使用更细的 0.35 rad 角容差。浏览器解码后计算三角形法线；无外部网格文件、URL、库或加载器。

## 验证入口

```powershell
python %USERPROFILE%\.agents\skills\cad-delivery-gate\scripts\delivery_gate.py --artifact <STEP> --expect-volume-mm3 <V> --expect-area-mm2 <A> --expect-com <x,y,z> --require-closed --json-out <GATE.json>
```

四份数值 sidecar 位于 `STEP/*.step.expect.json`，闸门报告位于 `GATE/*.gate.json`，逐单体预览位于 `snapshots/*.png`。渲染网格是视觉LOD，不替代 STEP 的尺寸与验证真相源。
