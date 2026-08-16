export type CopilotActionType = 'rewrite' | 'concise' | 'professional' | 'technical' | 'audit' | 'custom'

export type CopilotTarget = 'profile' | 'summary' | 'headline' | 'project' | 'experience' | 'skills' | 'portfolio'

export interface CopilotIssue {
  severity: 'low' | 'medium' | 'high'
  section: string
  issue: string
  recommendation: string
}

export interface CopilotResult {
  type: 'rewrite' | 'audit'
  target: string
  suggested?: string
  reason?: string
  factualChanges?: boolean
  issues?: CopilotIssue[]
}

export interface CopilotRequestPayload {
  action: CopilotActionType
  target: CopilotTarget
  currentContent?: string
  instruction?: string
}
