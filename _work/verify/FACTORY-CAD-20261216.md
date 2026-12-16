# U-20261216-12 · factory CAD 交付记录

日期：2026-12-16。范围仅 `_work/themes/factory.html`、`_work/models/factory/`、`_work/verify/factory-*`、`_work/shots2/cad-factory-*.png` 及本报告；`index.html` 只由 `node _work/assemble.mjs` 生成。

## 1. CAD 单体与独立期望

建模使用系统 Python 3.12.10 / build123d 0.10.0，单位 mm，+Z 向上。尺寸、假设、公式和场景换算见 `_work/models/factory/MODEL-NOTES.md`。期望值来自显式尺寸的闭式算术，未读取 `shape.volume` / `shape.area` 作为期望。

| 单体 | 核心尺寸与零件 | 期望体积 mm³ | 期望面积 mm² | 期望质心 mm | 闸门 |
|---|---|---:|---:|---|---|
| conveyor | 1300 mm 输送模块；30 个实体：侧梁、皮带、17 滚筒、4 支腿/脚板、电机/齿轮箱 | 1710140.09729437 | 527517.4298311971 | [68.0480803423, 14.7876211410, 38.3650592762] | PASS |
| workpiece_pod | 64×58×42 C6 竖边倒角壳体、舱盖、连接器、LED、4 紧固件、5 散热片；13 实体 | 159552.06361932785 | 21952.125427034884 | [-0.1481215466, 0, 21.7851963170] | PASS |
| robot_arm | 155+135 mm 双连杆、法兰底座、肩/肘/腕关节、侧腹板、双夹爪；28 实体 | 659970.29650331 | 142623.6218495525 | [73.5818449323, 0, 52.6748280995] | PASS |
| control_cabinet | 90×64×112 柜体、底座、门/屏/通风条/把手、灯杆与三色灯；14 实体，总高 222 | 754609.0595182815 | 89821.04350351552 | [0.0118736979, -0.9721166089, 57.2150094739] | PASS |

每个 STEP 均以显式 `--expect-volume-mm3 --expect-area-mm2 --expect-com --require-closed --json-out` 调用 `delivery_gate.py`。四次 `OVERALL: PASS`；实测体积/面积/质心与上表的相对偏差均为 **0.000%**（输出精度），`valid=True`。

| 单体 | 实测体积 / 面积 | 实体 / 面 | 报告 | 已查看预览 |
|---|---|---:|---|---|
| conveyor | 1710140.0972943774 / 527517.4298312 | 30 / 126 | `_work/models/factory/GATE/conveyor.gate.json` | `_work/models/factory/snapshots/conveyor.png` |
| workpiece_pod | 159552.06361932814 / 21952.125427034935 | 13 / 67 | `_work/models/factory/GATE/workpiece_pod.gate.json` | `_work/models/factory/snapshots/workpiece_pod.png` |
| robot_arm | 659970.2965032166 / 142623.621849555 | 28 / 117 | `_work/models/factory/GATE/robot_arm.gate.json` | `_work/models/factory/snapshots/robot_arm.png` |
| control_cabinet | 754609.0595182823 / 89821.04350351592 | 14 / 72 | `_work/models/factory/GATE/control_cabinet.gate.json` | `_work/models/factory/snapshots/control_cabinet.png` |

对应独立 sidecar 为 `_work/models/factory/STEP/<name>.step.expect.json`。

## 2. 确定性内联网格

- `_work/models/factory/export_meshes.py` 从同一尺寸源逐零件调用 `shape.tessellate(0.8, 0.8)`，将 0.1 mm int16 坐标和 uint8 材料索引编码为 base64，机械替换主题中的 `@@CAD_MESH_BEGIN@@` / `@@CAD_MESH_END@@`。
- 连续两次导出的 8 个网格三角形数及生成块字节完全一致；清单在 `_work/models/factory/mesh-manifest.json`。
- 独立三角形 3,268：conveyor 1224、pod 412、robot_base 540、robot_upper 276、robot_fore 276、robot_gripper 60、cabinet 360、cabinet_body 120。
- 浏览器只使用 `atob` / `DataView` 解码，无外部文件、URL、第三方库或运行时加载器；初始化时计算法线，实例化时做平移/均匀缩放/Z 轴旋转。
- 场景映射 `(X,Y,Z)_CAD -> (0.01X,0.01Z,-0.01Y)_scene`；高亮、运行/停止 LED、灯塔脉冲、作业进度、IK、阴影偏好与质量降级保留。
- `MAX_V` 从 24,000 调整为 70,000；最终每帧实际写入 63,654 顶点（含地面/阴影），`bufferSubData` 仅上传实际使用子数组。

## 3. 装配、尺寸与运行结果

实际命令：

```powershell
python _work/models/factory/export_meshes.py
node _work/assemble.mjs
node _work/verify/factory-cad-check.mjs
```

factory 浏览器检查对应装配输出：`[assemble] wrote ../index.html bytes=648780 lines=5523 fragments=10`。包导入整理后再次导出，factory 主题 SHA-256 前后均为 `35504FF612AFAE9B4F320ABBFB6834ACD33E4D1B71C3647FB49C2559001D8FD0`，证明运行时输出未变；最后观测的并行总装配为 `bytes=758645 lines=5545 fragments=10`。

- 开始读取时 `index.html`：**429,596 bytes**。
- factory 浏览器检查时的 `index.html`：**648,780 bytes**（当时差值 +219,184）。
- 本单元最后一次装配观测：**758,645 bytes**；相对开始总差 **+329,049 bytes**。
- factory 生成块：**83,414 UTF-8 bytes**；最终 factory 片段：**111,824 bytes**，本单元新增内容低于约 120 KB 目标。
- 注意：总 index 差值包含并行 agent 对其他主题片段的修改，不能全归为 factory；最后总装配未再重复跑已通过的浏览器检查，factory 片段由上述哈希证明未变。factory 的确定性新增数据以 83,414-byte 生成块为准。

最终 Playwright / SwiftShader 结果（完整数据 `_work/verify/factory-cad-results.json`）：

| 检查 | 实测 |
|---|---|
| 挂载 / 主题 | `HF.mountedMeta.factory.ok=true`，active=`factory` |
| WebGL | `#f-notice.hidden=true`，画布 1920×1080 且可见 |
| CAD 探针 | ready=8，独立 triangles=3268，实际 vertices=63654 |
| FPS | **45.4853**，质量档 0；阈值 >=15 |
| 1920 中心区域像素 | stddev=37.3525，unique=3220 |
| 1600 中心区域像素 | stddev=37.5542，unique=3702 |
| 控制台 / pageerror | **0** |
| 交互 | 点击第二产线选中成功；阴影开关文本切换成功；R 键路径无异常 |
| 强制 WebGL 不可用 | notice 可见、GL 隐藏、2D canvas 1280×720 可见，mountedOk=true，错误 0 |

## 4. 布局与视觉复核

`factory-cad-check.mjs` 在 1600×900、1440×900、1366×768、1280×720 逐一断言左右面板、toolbar、hint 不重叠、不离屏、无横向裁切，面板文字无隐藏溢出。全部通过；1366×768 与 1280×720 的 hint 底边分别为 717 / 669，toolbar 顶边分别为 718 / 670，保持 1 px 间隔。

已亲自读取并复核：

- `_work/shots2/cad-factory-1920.png`
- `_work/shots2/cad-factory-1600.png`

最终图无临时 toast 遮挡；工件倒角/舱盖/紧固件/LED、输送线滚筒/支腿/电机、机械臂关节/腹板/夹爪和控制柜/灯塔均可辨，面板无截断或互相覆盖。

## 5. 限制与交接

- STEP 是未布尔融合的零件复合体；闭式体积/面积按零件求和，接触或局部搭接面的面积仍计入，定义与闸门实测一致。
- 浏览器使用 0.8 rad 角容差的视觉 LOD，STEP 与预览是更高精度的尺寸真相源；柜体通风条为凸起几何，不是布尔开槽。
- 本次运行的是 factory 专项与降级检查，未声称通过全主题总验证；并行主题的改动不属于本单元。
-  continuation session：`redacted-session`。
