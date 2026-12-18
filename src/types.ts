export type ShapeName = 'mobile' | 'chip' | 'laptop' | 'gear' | 'headphones' | 'pencil' | 'dumbbell' | 'mug' | 'chat' | 'bulb'

export interface Link {
  label: string
  url: string
}

export interface Profile {
  name: string
  shell: string
  role: string
  motto: string
  summary: string
  pillars: string[]
  values: string[]
  links: Link[]
  email: { user: string; domain: string }
}

export interface Chapter {
  note: string
  question: string
  messages: string[]
  shape: ShapeName
}

export interface About {
  story: Chapter[]
  hobbies: { title: string; text: string; shape: ShapeName }[]
}

export type Visibility = 'open' | 'product' | 'private'

export interface Project {
  title: string
  visibility: Visibility
  role?: string
  description: string
  highlight?: string
  outcome?: string
  stack: string[]
  siteUrl?: string
  repoUrl?: string
}

export interface Skill {
  name: string
  level: number
}

export interface Skills {
  main: Skill[]
  also: Skill[]
  learning: string[]
}

export interface Education {
  course: string
  institution: string
  period: string
  highlights: string[]
}

export interface Certification {
  name: string
  issuer: string
  date: string
  image?: string
  alt?: string
  verifyUrl: string
}

export interface Channel {
  name: string
  handle: string
  description: string
  url: string
}

export interface SocialInitiative {
  title: string
  org: string
  period: string
  description: string
  impact?: string
  url?: string
}
