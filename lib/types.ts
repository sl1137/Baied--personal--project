export type Mode = 'scenario' | 'random' | 'custom'
export type TaskType = 'concept' | 'project' | 'question'
export type Audience = 'interviewer' | 'professor' | 'general' | 'other'
export type PracticeStep = 'setup' | 'guide' | 'explain' | 'feedback' | 'revision' | 'compare' | 'report'

export interface GuideRound {
  question: string
  hint: string
  answer: string
  feedback?: string
}

export type DimensionLevel = 'low' | 'medium' | 'high'

export interface DimensionScore {
  key: 'clarity' | 'structure' | 'specificity' | 'logicalFlow' | 'impact'
  score: number              // 0-100
  level: DimensionLevel      // derived bucket
  comment: string            // 1-2 sentence diagnosis + actionable hint
}
export type ScenarioCategory = 'career' | 'academic'

export interface ScenarioPreset {
  taskType: TaskType
  audience: Audience
  exampleGoal: string
  suggestedFocusTags: string[]
}

export interface Scenario {
  id: string
  title: string
  category: ScenarioCategory
  description: string
  preset: ScenarioPreset
}

export interface Frame {
  title: string
  description: string
  scaffolds: string[]
  visualType?: 'linear' | 'triangle' | 'funnel' | 'layered'
}

export type FrameStepStatus = 'covered' | 'partial' | 'missing'
export interface FrameStepDiagnosis {
  status: FrameStepStatus
  note: string
}

export interface FeedbackData {
  overallRead: string
  strengths: string[]
  improvements: string[]
  suggestedFrames: Frame[]
  recommendedFrameIndex: number      // 0 | 1 | 2, AI-selected best frame
  recommendationReason: string       // one sentence why this frame fits
}

export interface ComparisonData {
  whatImproved: string[]
  stillNeeds: string[]
  logicAnalysis?: string             // how the structure changed
  optimizedExample?: string          // AI-generated polished version
  dimensions?: DimensionScore[]      // per-axis breakdown for Report page
}

export interface Session {
  mode: Mode
  // Scenario / Custom
  scenarioId?: string
  scenarioTitle?: string
  taskType: TaskType
  audience: Audience
  focusTags: string[]
  oneLineGoal: string        // auto-set internally; not shown to user in scenario/random
  // Random mode
  randomTopic?: string       // user's selected category or keyword
  randomQuestion?: string    // AI-generated question shown to user
  // Guide
  guideRounds?: GuideRound[]
  // All modes
  v1Text: string
  feedback?: FeedbackData
  chosenFrame?: Frame
  frameDiagnosis?: FrameStepDiagnosis[]
  v2Text: string
  comparison?: ComparisonData
}

export interface ArchivedSession {
  id: string
  archivedAt: string          // ISO date string
  mode: Mode
  scenarioTitle: string       // display name
  taskType: TaskType
  v1Text: string
  v2Text: string
  feedback?: FeedbackData
  comparison?: ComparisonData
  focusTags: string[]
  randomQuestion?: string
}

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  concept: 'Explain a concept',
  project: 'Introduce a project',
  question: 'Answer an open-ended question',
}

export const AUDIENCE_LABELS: Record<Audience, string> = {
  interviewer: 'Interviewer',
  professor: 'Professor / classmates',
  general: 'General audience',
  other: 'Other',
}

export const FOCUS_TAGS = [
  'main idea',
  'definition',
  'why it matters',
  'example',
  'logical flow',
  'key feature',
  'what makes it different',
  'my role',
  'conclusion',
]

export const MODE_LABELS: Record<Mode, string> = {
  scenario: 'Scenario',
  random: 'Random challenge',
  custom: 'Custom',
}
