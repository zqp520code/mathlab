# MathLab 数形实验室

给高中生的动手数学工具：分步解一元二次方程、拖动三角形顶点、调参数看函数图像、随堂测即时反馈。中文界面，步骤比答案重要。

Kiroween 2026 · Costume Contest 参赛项目。

## 用 Kiro 的方式

按 Kiro spec 驱动流程，见 `.kiro/specs/math-tutor/`：

- `requirements.md` — 四个模块的需求
- `design.md` — 页面结构 + 交互设计
- `tasks.md` — 拆成小任务逐个实现（带 11 月 27 日 → 12 月 4 日排期）
- `.kiro/steering/product.md` — 产品说明

## 运行

纯静态页面，无后端、无构建步骤、无外部依赖：

```bash
# 本地预览
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

或直接双击 `index.html` 打开。

## 部署

GitHub Pages：仓库 Settings → Pages → Deploy from branch，根目录即站点根。

## 排期

11 月 27 日搭骨架 → 28–29 日代数 + 函数 → 30 日几何 + 随堂测 → 12 月 1 日打磨 → 2 日录视频 + 写 Devpost 页 → 3 日缓冲 → 4 日上午提交（14:00 PT 前）。

## Built With

Kiro (spec-driven development: requirements, design and tasks in `.kiro/specs/math-tutor/`), HTML, CSS, JavaScript, Canvas/SVG
