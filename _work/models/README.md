# 部件级三维建模工作流（天枢气象 · 2026-12-16）

本目录存放 4（factory 数据装配车间）、8（park 微缩园区）、9（hq 回字形总部）三个主题的
**部件级 CAD 模型源文件、校验产物与网格导出脚本**。运行时仍是单文件、零库、零后端：
CAD 只作为离线设计/验证来源，导出后的简化网格以内联 JS 数据嵌入各主题 HTML。

## 工具链（已实测）
- 系统 `python`（3.12）已安装 `build123d 0.10.0` + OCP + numpy + scipy + PIL。**直接用 `python` 即可**，无需等待 `uvx cadgen` 下载（本机未安装 cadgen，uvx 首次下载很慢）。
- 冒烟示例：`_work/models/_smoke/smoke_box.py`（STEP + STL + tessellate + 交付闸门 PASS）。
- 交付闸门：
  ```powershell
  python %USERPROFILE%\.agents\skills\cad-delivery-gate\scripts\delivery_gate.py `
    --artifact _work\models\<theme>\STEP\<part>.step `
    --expect-volume-mm3 <V> --expect-area-mm2 <A> --expect-com x,y,z `
    --require-closed --json-out _work\models\<theme>\GATE\<part>.gate.json
  ```
  同时把期望值写成 `<part>.step.expect.json`（`{"volume_mm3":..,"area_mm2":..,"com":[x,y,z]}`）。
- 预览图：`python _work/models/preview_util.py <part>.step <out.png>`（等轴测着色预览；也可 import `render_shape`）。
- 网格导出：各主题自带 `export_meshes.py`，从 build123d 形状 `shape.tessellate(tol, ang)` 生成紧凑 JS 数组并写入主题 HTML 的生成块（保留再生成脚本，确定性可复现）。

## 约定
- 模型单位 mm、+Z 向上；场景单位换算与假设写进 `_work/models/<theme>/MODEL-NOTES.md`。
- 目录：`_work/models/<theme>/{src,STEP,snapshots,GATE}`。
- 每主题至少 3 个关键"单体"有 STEP + 独立期望值 + 交付闸门 PASS + 预览图复核；其余装饰仍须来自 CAD 或明确几何源。
- 期望值（体积/面积/质心）必须由尺寸表/闭式算术独立算出，不得直接抄 `shape.volume` 充当"独立期望"。
- 运行时约束：WebGL1；不新增外部 URL/库/字体；不破坏主题数据绑定、交互、降级 2D、FPS 降级、quality levels。
- 主题 HTML 以外文件（core.html/其它主题）由对应负责人修改，避免并行冲突。

## 主题单体清单（目标）
- **factory**（4）：输送线模块（机架/皮带/滚筒/支腿/电机）、数据工件舱、工业机械臂（底座/关节/大小臂/夹爪）、控制柜/三色灯塔。
- **park**（8）：百叶箱（Stevenson screen，百叶/支腿/斜顶/门）、风杯风速仪+风向标（三杯/横臂/塔杆/底座）、雷达罩（基座/半球罩/接缝/爬梯）、观测小屋/雨量筒/探空气球。
- **hq**（9）：回字形翼楼（台基/勒脚/檐口/壁柱/窗框/入口雨棚）、角楼（分段塔身/塔冠/天线）、中央指挥核/广场环、屋顶设备。
