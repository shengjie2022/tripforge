import { useEffect, useState } from 'react'
import { clearAIConfig, loadAIConfig, saveAIConfig, type AIConfig } from './client'

/** Keep AI configuration synchronized across controls on the same page. */
export function useAIConfig() {
  const [cfg, setCfg] = useState<AIConfig | null>(loadAIConfig)
  useEffect(() => {
    const sync = () => setCfg(loadAIConfig())
    window.addEventListener('tripforge-ai-config', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('tripforge-ai-config', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const save = (next: AIConfig) => {
    saveAIConfig(next)
    setCfg(next)
    window.dispatchEvent(new Event('tripforge-ai-config'))
  }
  const clear = () => {
    clearAIConfig()
    setCfg(null)
    window.dispatchEvent(new Event('tripforge-ai-config'))
  }
  return { cfg, loaded: true, save, clear }
}
