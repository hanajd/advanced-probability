# 高等概率论期末复习

[打开复习手册](https://hanajd.github.io/advanced-probability/) · [反例速查](https://hanajd.github.io/advanced-probability/#counterexamples) · [Skorokhod 构造与证明](https://hanajd.github.io/advanced-probability/#skorokhod) · [四种收敛](https://hanajd.github.io/advanced-probability/#modes) · [半天刷题](https://hanajd.github.io/advanced-probability/#a1) · [考前速查](https://hanajd.github.io/advanced-probability/#r1)

网站只需要 `index.html`。可在网页的 **Aa → 下载离线版 HTML** 保存到本地，直接用浏览器打开。中英文共用题号与进度。

- **知识卡片** 共 49 张。点击题干、标题和解析中的虚线词语或公式可直接查卡，关闭弹窗后继续读题。`#uc` 是一致连续，`#ac` 是函数绝对连续，`#event` 是积分的一致绝对连续，`#ui` 是一致可积。见 [K20 条件 Fatou–Lebesgue 定理](https://hanajd.github.io/advanced-probability/#fatou) 和 [K49 给定最大值或最小值](https://hanajd.github.io/advanced-probability/#extrema)。
- **常用记号** 对照第 5–8 讲与 Resnick 的 *A Probability Path*。用 $P$、$E$、$I_A$ 和 $E[X\mid\mathcal C]$。分布积分写 $dF(w)$，一般条件概率核用 $K(x,dy)$。`#stieltjes` 比较离散分布和密度两种情况。`#uniform-events` 对照 HW 5.2 与一致可积的不同量词。
- **半天刷题** 有 7 道应用题和 7 道综合题。A01–A07 为新编练习，P03、P06 可对照小测回忆题面。先用条件期望的性质计算，再做收敛、矩估计和弱收敛的应用。2、3、4 小时方案都含休息和考前速查。未排入当前计划的题收在选练区。
- **考前速查** 有 11 个检查点。[R11](https://hanajd.github.io/advanced-probability/#r11) 汇总九类条件期望公式，分支图可切换最大值、最小值和两种分布。5 分钟诊断依次核对条件二阶矩、两种均值收敛和条件概率界，每题可单独看答案。时间与选题是复习建议。
- **[易错点](https://hanajd.github.io/advanced-probability/#pitfalls)** 有 13 个条目，每条配示意图、原题链接和自测。M01–M03 区分上确界、最大值和上下极限，M04–M06 讨论条件期望与投影。用 [M07](https://hanajd.github.io/advanced-probability/#pit-ui) 比较两个尖峰的尾期望，再用 [M08](https://hanajd.github.io/advanced-probability/#pit-vitali) 判断哪一阶矩满足 Vitali 定理的条件。M09–M13 练习事件上的一致收敛、可积控制、Lindeberg 条件、分位数及弱收敛。
- **收敛脑图** 从「反例」进入。点一种收敛，沿箭头看另外三种。绿色实线表示成立，点方法名看证明。红色虚线表示一般推不出，点编号看反例。图下可逐条查看推导、可补的条件及定义。点「查看全图」或在图内按 Esc 取消聚焦，也可以切回从行读向列的表格。
- **反例** 按收敛与一致可积、条件期望、独立与预测、弱收敛、矩与积分收录 37 例，每例都有示意图或对照表。可筛选核心例子或搜索题号。
- **移动区间** 在 [E01](https://hanajd.github.io/advanced-probability/#ex-moving) 点格子选总编号 n，查看行号 m、行内位置 j、区间端点和取值。固定 u = 0.60，点「下一项」看第 10 项怎样换行到第 11 项，点「下一次取 1」逐行找命中的格子。把 u 调到 0.50，与 [E11](https://hanajd.github.io/advanced-probability/#ex-conditional-l1) 比较左右端点的约定。在 [E37](https://hanajd.github.io/advanced-probability/#ex-conditional-spike) 沿竖线对 V 取平均，再对照原序列和条件均值的路径。
- **Skorokhod 构造与证明** 收录 10 道例题。目录上方的快检对比边缘分布与原空间的联合分布。SK01–04 从分布出发构造副本，SK05–07 由弱收敛证明积分、矩与分布函数收敛，SK08–10 处理独立性、HW 6.3 和条件期望。
- **作业 5–9** 按原顺序整理 12 题，每题可展开对照英文题面。HW 6.1(ii)、7.2、7.3 默认显示修正后的题干。勘误说明和原始印法只在展开对照时出现，组卷与导出使用修正版。网站不附原始 PDF。
- **专题复习** 有 12 节讲义复习、10 道 Skorokhod 例题和 11 道判断题。基础定理的证明与例题解析默认折叠，每节有相关应用题入口。
- **公开题库** 有 156 道转述或改编题，参考出处列在题面上方，含 Resnick 的 *A Probability Path* 与 Driver 的概率论笔记。公开题库与课程作业分区。
- **组卷** 支持手动选择、分专题随机抽题和分别导出双语试题或解析。当前语言决定导出语言。
- **收藏夹** 可查看收藏、再看和掌握记录。`/` 搜索题号、知识点或关键词，方向键翻页，Esc 关闭弹窗。记录只保存在本浏览器，换设备可通过 **Aa → 导出记录 / 导入记录** 迁移。

## 更新网页

使用 Node.js 22 和 npm。只需首次安装或更新依赖时运行 `npm ci`。编辑下方源文件后运行 `npm test`，它会重建单文件并校验公式、题号和内部链接。检查本地 `index.html` 后，将改动和生成的 `index.html` 一起提交并推送到 `main`。GitHub Pages 从主分支根目录发布。

| 修改对象 | 对应文件 |
|---|---|
| 知识卡与四种收敛 | `content/concept-cards.txt`、`modes.json`、`compare.json`、`notation.json` |
| 应用题与复习顺序 | `content/applications*.txt`、`content/plan.json`、`content/strategy.html` |
| 刷题、速查、作业 | `content/sprint*.txt`、`quick*.txt`、`homework*.txt` |
| 复习专题与判断题 | `content/review*.txt`、`recall*.txt` |
| 易错点、配图与自测 | `content/pitfalls.txt`、`src/pitfalls.js`、`src/pitfalls.css` |
| 收敛脑图、对照表与快检 | `content/convergence-map.txt`、`content/boundary-checks.txt`、`src/convergence.js` |
| 反例与 Skorokhod 例题 | `content/counterexamples.txt`、`content/skorokhod.txt`、`content/sk-intro.txt`、`src/examples.js` |
| 解析配图、分组表、交互演示 | `src/illustrations.js` 中的 `placements` 指定题号与插入位置，样式在 `src/illustrations.css`，原有路径、分位数和条件分布实验在 `src/figures.js` |
| 题库及分类 | `content/library.json`、`library.zh.json`、`topics.json` |
| 题下卡片与题干链接 | `content/links.json`、`src/terms.cjs`、`build.cjs` |
| 作业英文题面与小测回忆题面 | `content/printed.txt` |
| 阅读、导航、图示与组卷 | `src/` 下的 HTML、CSS、JS 文件 |

`content/plan.json` 按练习顺序列出稳定的题号。每个数组依次写 2、3、4 小时安排的分钟数，0 表示选练。`npm test` 会核对分钟总和、题号全集和两种语言中题干及解析的行间公式。

`@@` 开始一个条目，`%%` 分隔题干、答案及提示等字段。有勘误的作业在答案后增加一个 `%%` 字段写明修正内容，原题保存在 `content/printed.txt`。知识卡的标题行下有 6 组英中配对行。中文行的 `@1@` 引用对应英文段落第一条行间公式。修改题目时保留原条目 ID，已有的收藏和链接就仍然有效。题库和专题的中英文版应使用同样的数学公式。如果增减总题数，需同步更新分类及 `check.cjs` 的数量校验。

公式由 [KaTeX](https://katex.org/) 排版，许可声明嵌入网页。网站不需要外部字体、账号、分析脚本或后端服务。
