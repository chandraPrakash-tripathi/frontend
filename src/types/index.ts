export interface User {
  id: string
  email: string
  name: string
  picture?: string
  telegram_chat_id?: string
  is_active: boolean
}

export interface Preferences {
  id: string
  user_id: string
  target_roles: string[]
  required_skills: string[]
  preferred_locations: string[]
  experience_min: number
  experience_max: number
  min_salary_lpa: number
  company_blacklist: string[]
  platforms: string[]
  min_score: number
  scan_interval_hours: number
  agent_enabled: boolean
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user_id: string
  email: string
  name: string
  picture?: string
}