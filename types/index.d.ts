export type ChecklistItem = { text: string; done: boolean; exemplo?: string; nota?: string; fase?: string }
export type ChecklistSection = { title: string; items: ChecklistItem[] }
export type Checklist = { title?: string; updated?: string; note?: string; sections: ChecklistSection[]; error?: string }
declare module 'claude-code' {
  interface PluginState {
    'tiba-web-checklist': {
      data: Shaped<Checklist>
      expanded: Shaped<Record<string, boolean>>
    }
  }
}
