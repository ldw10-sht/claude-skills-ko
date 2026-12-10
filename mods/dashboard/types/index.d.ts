export type Context = { tokens?: number; window: number; percent?: number }
export type Totals = { input: number; output: number; cached: number; requests: number }
export type Running = { id: string; tool: string; detail: string }
export type Note = { text: string; at: number }
export type Tab = 'live' | 'notes'

declare module 'claude-code' {
  interface PluginState {
    dashboard: {
      context: Context | null
      totals: Totals
      running: Running[]
      files: string[]
      notes: Note[]
      tab: Tab
    }
  }
}
