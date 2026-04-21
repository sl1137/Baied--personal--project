import type { Scenario, ScenarioCategory } from './types'

export const SCENARIOS: Scenario[] = [
  // ── Career ─────────────────────────────────────────────────────────────────
  {
    id: 'career-technical-project',
    title: 'Introduce a past project',
    category: 'career',
    description: 'Present a technical project to an interviewer — clearly and concisely.',
    preset: {
      taskType: 'project',
      audience: 'interviewer',
      exampleGoal: 'Explain what I built, why it mattered, and what my role was',
      suggestedFocusTags: ['key feature', 'my role', 'what makes it different'],
    },
  },
  {
    id: 'career-technical-concept',
    title: 'Explain a technical concept',
    category: 'career',
    description: 'Show depth of understanding by articulating a concept from your domain.',
    preset: {
      taskType: 'concept',
      audience: 'interviewer',
      exampleGoal: 'Explain this concept clearly without over-complicating it',
      suggestedFocusTags: ['definition', 'why it matters', 'example'],
    },
  },
  {
    id: 'career-behavioral',
    title: 'Answer a behavioral question',
    category: 'career',
    description: 'Structure a story-based answer for "Tell me about a time when…" questions.',
    preset: {
      taskType: 'question',
      audience: 'interviewer',
      exampleGoal: 'Tell a clear, structured story that shows my thinking and impact',
      suggestedFocusTags: ['logical flow', 'my role', 'conclusion'],
    },
  },
  {
    id: 'career-networking',
    title: 'Introduce work at a meetup',
    category: 'career',
    description: 'Give a concise, memorable intro to your project or work for a general audience.',
    preset: {
      taskType: 'project',
      audience: 'general',
      exampleGoal: 'Give a clear 60-second intro to what I am working on and why it matters',
      suggestedFocusTags: ['main idea', 'what makes it different', 'why it matters'],
    },
  },

  // ── Academic ───────────────────────────────────────────────────────────────
  {
    id: 'academic-concept',
    title: 'Explain a concept you studied',
    category: 'academic',
    description: 'Solidify understanding by explaining a concept in your own words.',
    preset: {
      taskType: 'concept',
      audience: 'professor',
      exampleGoal: 'Explain this concept in my own words without relying on memorized phrases',
      suggestedFocusTags: ['definition', 'example', 'why it matters'],
    },
  },
  {
    id: 'academic-project',
    title: 'Present a class project',
    category: 'academic',
    description: 'Walk through a class or capstone project for your professor or classmates.',
    preset: {
      taskType: 'project',
      audience: 'professor',
      exampleGoal: 'Present what I built, the problem it solves, and how it works',
      suggestedFocusTags: ['main idea', 'key feature', 'my role'],
    },
  },
  {
    id: 'academic-thesis',
    title: 'Defend thesis or dissertation',
    category: 'academic',
    description: 'Summarize your research contribution clearly for a committee or advisor.',
    preset: {
      taskType: 'question',
      audience: 'professor',
      exampleGoal: 'Articulate my research question, method, and contribution in 2 minutes',
      suggestedFocusTags: ['main idea', 'logical flow', 'conclusion'],
    },
  },
  {
    id: 'academic-discussion',
    title: 'Contribute to class discussion',
    category: 'academic',
    description: 'Frame a focused, relevant point to add to a seminar or class discussion.',
    preset: {
      taskType: 'question',
      audience: 'professor',
      exampleGoal: 'Make a focused point that connects the material to the discussion',
      suggestedFocusTags: ['main idea', 'why it matters', 'example'],
    },
  },
]

export const SCENARIOS_BY_CATEGORY: Record<ScenarioCategory, Scenario[]> = {
  career: SCENARIOS.filter((s) => s.category === 'career'),
  academic: SCENARIOS.filter((s) => s.category === 'academic'),
}

// ─── Topic categories for Random mode ────────────────────────────────────────

export interface TopicCategory {
  id: string
  label: string
  emoji: string
  examples: string[]
}

export const TOPIC_CATEGORIES: TopicCategory[] = [
  {
    id: 'interview',
    label: 'Job Interview',
    emoji: '',
    examples: ['self-introduction', 'behavioral question', 'project walkthrough', 'why this role'],
  },
  {
    id: 'work-report',
    label: 'Work Report',
    emoji: '',
    examples: ['weekly update', 'project status', 'quarterly review', 'proposal pitch'],
  },
  {
    id: 'social',
    label: 'Everyday Social',
    emoji: '',
    examples: ['explain your job', 'recommend something', 'share an opinion', 'small talk'],
  },
  {
    id: 'public-speaking',
    label: 'Public Speaking',
    emoji: '',
    examples: ['product demo', 'team presentation', 'conference talk', 'elevator pitch'],
  },
  {
    id: 'writing',
    label: 'Writing',
    emoji: '',
    examples: ['email draft', 'blog post outline', 'cover letter', 'essay argument'],
  },
  {
    id: 'any',
    label: 'Any topic',
    emoji: '',
    examples: ['surprise me', 'anything interesting', 'random topic'],
  },
]

export const TOPIC_CATEGORIES_ZH: Record<string, string> = {
  interview: '求职面试',
  'work-report': '工作汇报',
  social: '日常社交',
  'public-speaking': '公开演讲',
  writing: '写作提升',
  any: '不限',
}
