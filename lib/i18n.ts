export type Lang = "en" | "zh"

const translations = {
  en: {
    nav: { archive: "Archive", home: "← Home", backToHome: "Back to home" },
    home: {
      title: "Practice explaining\nwhat you know",
      subtitle: "More clearly. More structurally. In your own words.",
      scenario: { title: "Scenario", desc: "Pick a real-world scenario and practice in that context." },
      random: { title: "Random challenge", desc: "Pick a topic — I'll generate a question for you to answer." },
      custom: { title: "Custom", desc: "Describe your own scenario — I'll shape it and save it for you." },
      howItWorks: "How it works",
      steps: ["Set up", "Guided thinking", "Write & get feedback", "Revise & compare"],
      recommendation: {
        prefix: "Your recent pattern:",
        cta: "Practice this now",
        weakLabels: {
          clarity: "explanations tend to be unclear or hard to follow",
          structure: "answers lack a clear organizational framework",
          specificity: "responses stay too abstract — missing concrete details",
          logicalFlow: "ideas jump around without smooth transitions",
          impact: "conclusions don't land — missing the 'so what'",
        },
      },
    },
    common: { career: "career", academic: "academic", optional: "(optional)", cancel: "Cancel", edit: "Edit", back: "Back", speak: "Speak", stopRecording: "Stop", transcribing: "Transcribing…" },
    setup: {
      scenario: {
        title: "Pick your scenario",
        subtitle: "Choose what fits you — I'll tailor my feedback to that context.",
        myScenarios: "My scenarios",
        career: "Career",
        academic: "Academic",
        startBtn: "Start practicing",
        whatExplain: "What specifically will you explain?",
      },
      random: {
        title: "Random challenge",
        subtitle: "Pick a topic — I'll generate a scenario for you to practice.",
        topicArea: "Topic area",
        selectTopic: "Select a topic…",
        keyword: "Keyword",
        optional: "(optional)",
        yourScenario: "Scenario",
        yourQuestion: "Your question",
        generateBtn: "Generate",
        regenerateBtn: "Regenerate",
        startBtn: "Start practicing",
      },
      custom: {
        title: "Create your own",
        subtitle: "Describe the scenario you want to practice — I'll shape it into something focused.",
        whatPractice: "Scenario description",
        placeholder: "e.g. I want to practice explaining my internship project to a recruiter, I need to practice talking about transformer architecture...",
        refineBtn: "Refine this scenario",
        yourScenario: "Your scenario",
        saveToLibrary: "Save to my scenarios",
        startBtn: "Start practicing",
      },
    },
    guide: {
      title: "Let's think it through",
      subtitle: "Answer these questions one at a time — they'll help you organize your thoughts before writing.",
      hint: "Hint",
      submitAnswer: "Submit",
      next: "Next question",
      writeFullAnswer: "Write your full answer",
      roundLabel: "Question",
      aiComment: "Coach",
      yourThinking: "Your guided thinking",
      generating: "Generating questions…",
      retry: "Try again",
    },
    explain: {
      title: "Explain it in your own words",
      subtitle: "Don't worry about being perfect. Say it the way you naturally would.",
      placeholder: "Explain it the way you would naturally say it. It doesn't need to be perfect — just start.",
      chars: "characters",
      tooShort: "Keep going — a little more to work with",
      getBtn: "Get feedback",
      yourQuestion: "Your question",
    },
    feedback: {
      title: "Here's what I noticed",
      subtitle: "Review your answer alongside the feedback below.",
      overallRead: "Overall read",
      whatsWorking: "What's working",
      whatToImprove: "What to improve",
      yourAnswer: "Your answer",
      startRevision: "Start Revision",
      chooseFrame: "Choose a framework",
      frameSubtitle: "Select one to guide your revision",
      recommended: "Recommended for you",
      useThis: "Use this",
      otherOptions: "Other options",
    },
    revision: {
      title: "Revise your explanation",
      subtitle: "Diagnose what each step covers, then rebuild your answer below.",
      recommendedFrame: "Recommended frame",
      otherFrames: "Other options",
      yourOriginal: "Your original answer",
      toImprove: "Points to address",
      yourRevision: "Your revised explanation",
      placeholder: "Use the scaffold above as a guide. Rebuild your answer in your own voice...",
      compareBtn: "Compare versions",
      addressTip: "Try to address each point as you rewrite below.",
      viewOriginal: "View original answer",
      hideOriginal: "Hide original answer",
      diagnosing: "Diagnosing each step…",
      statusCovered: "Covered",
      statusPartial: "Weak",
      statusMissing: "Missing",
    },
    compare: {
      title: "See how you improved",
      subtitle: "Here's a full breakdown of what changed.",
      whatImproved: "What improved",
      stillNeeds: "Still worth working on",

      optimizedExample: "Optimized example",
      v1: "Version 1",
      v2: "Version 2",
      reviseAgain: "Revise once more",
      newPractice: "New practice",
      saveArchive: "Save to archive",
      viewReport: "View full report",
      viewVersions: "View both versions",
    },
    report: {
      title: "Detailed analysis report",
      subtitle: "A breakdown of how your final answer scored across each dimension.",
      breakdownTitle: "Performance snapshot",
      breakdownSubtitle: "Where your revised answer landed across the five axes.",

      optimizedTitle: "Scaffold for next practice",
      optimizedSubtitle: "A fill-in template you can use to rebuild this answer next time.",
      improvementsTitle: "Suggestions for next time",
      saved: "Saved to archive",
      levels: { low: "Low", medium: "Medium", high: "High" },
      dimensions: {
        clarity: "Clarity",
        structure: "Structure",
        specificity: "Specificity",
        logicalFlow: "Logical flow",
        impact: "Impact",
      },
    },
    archive: {
      title: "Archive",
      subtitle: "Your past practice sessions.",
      empty: "No sessions saved yet.",
      startPracticing: "Start practicing",
      v1: "Version 1",
      v2: "Version 2",
      viewVersions: "View both versions",
      deleteRecord: "Delete this record",
      chars: "chars",
      totalSessions: "Sessions",
      recentTrend: "Recent trend",
      coachingTitle: "Based on your recent sessions",
    },
    steps: ["Setup", "Think", "Explain", "Feedback", "Revise", "Compare"],
    modes: { scenario: "Scenario", random: "Random challenge", custom: "Custom" },
    errors: {
      feedback: "Couldn't generate feedback. Check your API key and try again.",
      compare: "Couldn't generate comparison. Check your API key and try again.",
      question: "Couldn't generate a question. Try again.",
      polish: "Couldn't polish your scenario. Try again.",
      generic: "Something went wrong",
      goBack: "Go back",
    },
  },

  zh: {
    nav: { archive: "历史记录", home: "← 首页", backToHome: "返回首页" },
    home: {
      title: "练习用自己的话\n表达你所知道的",
      subtitle: "更清晰。更有结构。用你自己的语言。",
      scenario: { title: "场景练习", desc: "选择一个真实场景，在具体情境下练习。" },
      random: { title: "随机挑战", desc: "选择主题，我来出题，你来作答。" },
      custom: { title: "自定义", desc: "描述你想练习的场景，我来整理并保存。" },
      howItWorks: "使用方式",
      steps: ["设置", "引导思考", "作答与反馈", "修改与对比"],
      recommendation: {
        prefix: "你最近的模式：",
        cta: "现在就练",
        weakLabels: {
          clarity: "表达不够清晰，不容易跟上",
          structure: "回答缺少清晰的组织框架",
          specificity: "内容偏抽象，缺少具体细节",
          logicalFlow: "想法跳跃，缺少连贯过渡",
          impact: "结论没有落点——缺少'所以呢'",
        },
      },
    },
    setup: {
      scenario: {
        title: "选择你的练习场景",
        subtitle: "选择最符合你情况的——我会根据情境给出针对性反馈。",
        myScenarios: "我的场景",
        career: "职业",
        academic: "学术",
        startBtn: "开始练习",
        whatExplain: "你具体要解释什么？",
      },
      random: {
        title: "随机挑战",
        subtitle: "选择一个主题——我来生成一个练习场景。",
        topicArea: "主题领域",
        selectTopic: "选择主题……",
        keyword: "关键词",
        optional: "（可选）",
        yourScenario: "场景",
        yourQuestion: "你的题目",
        generateBtn: "生成",
        regenerateBtn: "重新生成",
        startBtn: "开始练习",
      },
      custom: {
        title: "自定义场景",
        subtitle: "描述你想练习的场景——我来整理成清晰的练习内容。",
        whatPractice: "场景描述",
        placeholder: "例如：我想练习向招聘人员介绍我的实习项目，我需要练习讲清楚 Transformer 架构……",
        refineBtn: "整理场景",
        yourScenario: "你的场景",
        saveToLibrary: "保存到我的场景",
        startBtn: "开始练习",
      },
    },
    guide: {
      title: "先理清思路",
      subtitle: "逐一回答这些问题——帮你在动笔前理清要点。",
      hint: "提示",
      submitAnswer: "提交",
      next: "下一题",
      writeFullAnswer: "开始完整作答",
      roundLabel: "引导",
      aiComment: "教练点评",
      yourThinking: "你的引导思考",
      generating: "正在生成引导问题……",
      retry: "重试",
    },
    explain: {
      title: "用你自己的话解释",
      subtitle: "不用追求完美。就用你平时说话的方式表达。",
      placeholder: "用你自然的方式表达。不需要完美——先开始就好。",
      chars: "字符",
      tooShort: "继续——再多写一点效果更好",
      getBtn: "获取反馈",
      yourQuestion: "你的题目",
    },
    feedback: {
      title: "以下是我的观察",
      subtitle: "对照下方反馈，回顾你的回答。",
      overallRead: "总体印象",
      whatsWorking: "做得好的地方",
      whatToImprove: "需要改进的地方",
      yourAnswer: "你的回答",
      startRevision: "开始修改",
      chooseFrame: "选择框架",
      frameSubtitle: "选择一个来引导你的修改",
      recommended: "为你推荐",
      useThis: "使用这个",
      otherOptions: "其他选项",
    },
    revision: {
      title: "修改你的解释",
      subtitle: "先看每一步是否覆盖到位，再重新组织你的回答。",
      recommendedFrame: "推荐框架",
      otherFrames: "其他选项",
      yourOriginal: "你的原始回答",
      toImprove: "需要改进的点",
      yourRevision: "你的修改版本",
      placeholder: "参考上面的支架，用你自己的方式重写答案……",
      compareBtn: "对比两个版本",
      addressTip: "在下方修改时尝试逐一回应这些要点。",
      viewOriginal: "查看原始回答",
      hideOriginal: "收起原始回答",
      diagnosing: "正在诊断每一步……",
      statusCovered: "已覆盖",
      statusPartial: "薄弱",
      statusMissing: "缺失",
    },
    compare: {
      title: "看看你的进步",
      subtitle: "这是你两个版本的完整对比分析。",
      whatImproved: "有哪些进步",
      stillNeeds: "还需要继续努力的",
      logicAnalysis: "结构分析",
      optimizedExample: "优化示范",
      v1: "版本一",
      v2: "版本二",
      reviseAgain: "再次修改",
      newPractice: "新练习",
      saveArchive: "保存到历史记录",
      viewReport: "查看完整分析报告",
      viewVersions: "查看两个版本",
    },
    report: {
      title: "完整分析报告",
      subtitle: "你的最终回答在各个维度上的详细评分。",
      breakdownTitle: "表现快照",
      breakdownSubtitle: "你修改后的回答在五个维度上的位置。",
      structureAnalysisTitle: "结构分析",
      optimizedTitle: "下次练习用的支架",
      optimizedSubtitle: "下次重新组织这个回答时，可以照着填空的模板。",
      improvementsTitle: "下次可以注意",
      saved: "已保存到档案",
      levels: { low: "偏低", medium: "中等", high: "较好" },
      dimensions: {
        clarity: "清晰度",
        structure: "结构性",
        specificity: "具体度",
        logicalFlow: "逻辑流畅",
        impact: "落点力度",
      },
    },
    archive: {
      title: "历史记录",
      subtitle: "你过去的练习记录。",
      empty: "还没有保存的记录。",
      startPracticing: "开始练习",
      v1: "版本一",
      v2: "版本二",
      viewVersions: "查看两个版本",
      deleteRecord: "删除这条记录",
      chars: "字符",
      totalSessions: "练习次数",
      recentTrend: "近期趋势",
      coachingTitle: "根据你最近的练习",
    },
    steps: ["设置", "思考", "表达", "反馈", "修改", "对比"],
    modes: { scenario: "场景练习", random: "随机挑战", custom: "自定义" },
    common: { career: "职业", academic: "学术", optional: "（可选）", cancel: "取消", edit: "编辑", back: "返回", speak: "说话", stopRecording: "停止", transcribing: "转译中……" },
    errors: {
      feedback: "无法生成反馈，请检查 API Key 后重试。",
      compare: "无法生成对比，请检查 API Key 后重试。",
      question: "无法生成题目，请重试。",
      polish: "无法整理场景，请重试。",
      generic: "出错了",
      goBack: "返回",
    },
  },
}

export type Translations = typeof translations.en

// Flat dot-notation accessor
type DotPaths<T, Prefix extends string = ""> = T extends string
  ? Prefix
  : T extends string[]
  ? Prefix
  : {
      [K in keyof T & string]: DotPaths<T[K], Prefix extends "" ? K : `${Prefix}.${K}`>
    }[keyof T & string]

export type TKey = DotPaths<Translations>

export function getT(lang: Lang) {
  const dict = translations[lang] as Record<string, unknown>
  return function t(key: string): string {
    const parts = key.split(".")
    let cur: unknown = dict
    for (const p of parts) {
      if (cur == null || typeof cur !== "object") return key
      cur = (cur as Record<string, unknown>)[p]
    }
    if (typeof cur === "string") return cur
    if (Array.isArray(cur)) return cur.join(", ")
    return key
  }
}

export function getArr(lang: Lang) {
  const dict = translations[lang] as Record<string, unknown>
  return function arr(key: string): string[] {
    const parts = key.split(".")
    let cur: unknown = dict
    for (const p of parts) {
      if (cur == null || typeof cur !== "object") return []
      cur = (cur as Record<string, unknown>)[p]
    }
    return Array.isArray(cur) ? (cur as string[]) : []
  }
}
