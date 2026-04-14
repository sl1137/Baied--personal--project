# Structure Coach

## 一句话
练习用自己的话，把你知道的事情讲清楚——更有条理、更有结构。

## 产品定位
Structure Coach 是一个 AI 驱动的表达训练工具，帮助用户在真实场景中练习如何有结构地表达自己的想法。它不是"写作改写器"，而是一个陪练——你用自然的方式说出你知道的内容，AI 诊断结构问题，给出框架建议，陪你改一版、再对比两版之间的进步。

目标用户：
- 求职者（要练习面试答题、项目介绍）
- 学生（要练习解释专业概念、答辩陈述）
- 需要在工作中清晰表达想法的人

## 核心价值
市面上的 AI 工具大多是"替你写"，Structure Coach 是"教你讲"：
- 不替你写答案，而是诊断你原话里的结构问题
- 推荐最适合当前内容的表达框架（STAR、Feature-Benefit-Differentiation 等）
- 两版对比：让你直观看到自己的进步，而不仅仅是得到一个改写结果

## 使用流程（6 步）

### 1. Setup（设置）
三种练习模式：
- **Scenario**：从预设真实场景中选（职业 / 学术）
- **Random**：选主题领域或关键词，AI 生成一道题
- **Custom**：自己描述想练习的场景，AI 整理成清晰的练习题

### 2. Explain（表达）
用户用自己的话自然说出答案。支持：
- 文字输入
- 语音输入（Web Speech API）

### 3. Feedback（反馈）
AI 分析后给出：
- Overall read：整体印象
- What's working：做得好的地方（绿色 bullet）
- What to improve：需要改进的地方（黄色 bullet）
- Recommended frame：最适合的表达框架（深色突出 CTA）
- Other options：备选框架可点击展开预览（含 step flow 图示），看完再决定要不要选

### 4. Revision（修改）
两区布局：
- **上排**：Recommended Frame（左，含 step flow 图示）+ Points to Address（右，琥珀色提醒卡）
- **下排**：一个大卡片，左半 Original Answer，右半 Revised Explanation 输入框，中间灰线分隔——用户可以边看原版边改

支持语音输入继续说。

### 5. Compare（对比）
两版直观对比：
- What improved：进步点
- Still needs work：还要努力的地方
- V1 / V2 并排显示
- 底部 CTA：「View full report →」进入完整分析报告

### 6. Report（完整分析报告）
- **维度评分**：5 个维度（Clarity / Structure / Specificity / Logical Flow / Impact），每维 0–100 分 + Low/Medium/High 等级 pill + 进度条 + AI 评语，可视化用户当前水平
- **Structure analysis**：AI 总结结构上的具体变化
- **Suggestions**：下次可以注意的点
- **Optimized example**：深色卡片高亮的 AI 优化示范
- 底部按钮：「New practice」/「Save to archive」

## 归档（Archive）
所有历史练习可回看，详情视图直接复用 Report 页面的组件（维度图表、结构分析、优化示范完全一致）。
- **列表行**：mode badge + 日期 + **平均分 pill**（rose / amber / emerald 三色）+ 5 个维度小圆点速览
- **展开详情**：V1 / V2 并排 + 完整 Report Body

## 技术栈
- **框架**：Next.js 16.2.3（Turbopack）+ React 19 + TypeScript 5
- **样式**：Tailwind CSS v4
- **AI**：Anthropic SDK（Claude）+ Google Generative AI
- **语音**：Web Speech API
- **i18n**：自建 `getT`/`getArr`（中 / 英双语）

## 设计语言
- **配色**：冷色 zinc 调性，白底为主，深色 zinc-900 作为主按钮和强调卡片
- **强调**：推荐项用深色卡片 + 白字突出；警示用 amber-50 + amber-600
- **字号**：标题 2xl-5xl 粗体；正文 sm-xs；标签 10-11px 粗体大写字间距
- **圆角**：统一 `rounded-2xl`
- **整体**：现代简洁，不花哨，聚焦阅读和输入

## 当前状态
已完成：完整 5 步流程、双语、语音输入、Archive、Revision 页面左右对比布局

待打磨（视觉细节）：
- Revision 页面上下排高度比例仍在迭代
- FrameVisual 组件支持 compact / minimal 两种密度
