# 高等概率论期末复习

[打开复习手册](https://hanajd.github.io/advanced-probability/) · [四种收敛](https://hanajd.github.io/advanced-probability/#modes) · [半天刷题](https://hanajd.github.io/advanced-probability/#p1) · [考前速查](https://hanajd.github.io/advanced-probability/#r1)

网站只需要 `index.html`。可在网页的 **Aa → 下载离线版 HTML** 保存到本地，直接用浏览器打开。中英文共用题号与进度。

- **知识卡片** 共 48 张。点击题干或标题中的虚线词语、公式可直接查卡，关闭弹窗后继续读题。`#uc` 是一致连续，`#ac` 是函数绝对连续，`#event` 是积分的一致绝对连续，`#ui` 是一致可积。
- **常用记号** 对照第 5–8 讲与 Resnick 的 *A Probability Path*。用 $P$、$E$、$I_A$ 和 $E[X\mid\mathcal C]$。分布积分写 $dF(w)$，一般条件概率核用 $K(x,dy)$。`#stieltjes` 比较离散分布和密度两种情况。`#uniform-events` 对照 HW 5.2 与一致可积的不同量词。
- **半天刷题** 有 7 道综合题，可选 2、3、4 小时。条件期望和条件独立排在前面。P3、P6 可展开对照小测回忆题面，新增追问属于综合练习。
- **考前速查** 有 10 个检查点。先用 5 分钟诊断，再回看标记项。时间与选题是复习建议。
- **作业 5–9** 按原顺序整理 12 题，每题可展开对照英文题面。HW 6.1(ii)、7.2、7.3 默认显示修正后的题干。勘误说明和原始印法只在展开对照时出现，组卷与导出使用修正版。网站不附原始 PDF。
- **专题复习** 有 12 节内容和 11 道判断题，含条件均值、分位数和收敛的交互示例。
- **公开题库** 有 156 道转述或改编题，参考出处列在题面上方，含 Resnick 的 *A Probability Path* 与 Driver 的概率论笔记。公开题库与课程作业分区。
- **组卷** 支持手动选择、分专题随机抽题和分别导出双语试题或解析。当前语言决定导出语言。
- **收藏夹** 可查看收藏、再看和掌握记录。`/` 搜索题号、知识点或关键词，方向键翻页，Esc 关闭弹窗。记录只保存在本浏览器，换设备可通过 **Aa → 导出记录 / 导入记录** 迁移。

## 更新网页

使用 Node.js 22 和 npm。只需首次安装或更新依赖时运行 `npm ci`。编辑下方源文件后运行 `npm test`，它会重建单文件并校验公式、题号和内部链接。检查本地 `index.html` 后，将改动和生成的 `index.html` 一起提交并推送到 `main`。GitHub Pages 从主分支根目录发布。

| 修改对象 | 对应文件 |
|---|---|
| 知识卡与四种收敛 | `content/concept-cards.txt`、`modes.json`、`compare.json`、`notation.json` |
| 刷题、速查、作业 | `content/sprint*.txt`、`quick*.txt`、`homework*.txt` |
| 复习专题与判断题 | `content/review*.txt`、`recall*.txt` |
| 题库及分类 | `content/library.json`、`library.zh.json`、`topics.json` |
| 题下卡片与题干链接 | `content/links.json`、`src/terms.cjs`、`build.cjs` |
| 作业英文题面与小测回忆题面 | `content/printed.txt` |
| 阅读、导航、图示与组卷 | `src/` 下的 HTML、CSS、JS 文件 |

`@@` 开始一个条目，`%%` 分隔题干、答案及提示等字段。有勘误的作业在答案后增加一个 `%%` 字段写明修正内容，原题保存在 `content/printed.txt`。知识卡的标题行下有 6 组英中配对行。中文行的 `@1@` 引用对应英文段落第一条行间公式。修改题目时保留原条目 ID，已有的收藏和链接就仍然有效。题库和专题的中英文版应使用同样的数学公式。如果增减总题数，需同步更新分类及 `check.cjs` 的数量校验。

公式由 [KaTeX](https://katex.org/) 排版，许可声明嵌入网页。网站不需要外部字体、账号、分析脚本或后端服务。
