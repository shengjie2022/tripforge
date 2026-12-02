import { useState } from 'react'
import {
  AI_PROTOCOL_LABELS,
  type AIConfig,
  type AIProtocol,
} from '../ai/client'

interface FieldsProps {
  /** 已有配置（用于回填） */
  initial?: AIConfig | null
  onSave: (cfg: AIConfig) => void
  onCancel?: () => void
  saveLabel?: string
  /** 额外的说明文字 */
  hint?: string
}

/** API 配置表单（增强提示与城市生成共用） */
export function AIConfigFields({
  initial,
  onSave,
  onCancel,
  saveLabel = '保存配置',
  hint,
}: FieldsProps) {
  const [baseUrl, setBaseUrl] = useState(initial?.baseUrl ?? 'https://api.openai.com/v1')
  const [apiKey, setApiKey] = useState(initial?.apiKey ?? '')
  const [model, setModel] = useState(initial?.model ?? 'gpt-4o-mini')
  const [protocol, setProtocol] = useState<AIProtocol>(initial?.protocol ?? 'openai')
  const [urlError, setUrlError] = useState('')

  const submit = () => {
    try {
      const url = new URL(baseUrl.trim())
      const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
      if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) throw new Error('请使用 HTTPS；本机 localhost 可使用 HTTP')
      setUrlError('')
      onSave({ baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), model: model.trim(), protocol })
    } catch (e) {
      setUrlError(e instanceof Error ? e.message : '接口地址无效')
    }
  }

  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      {hint && (
        <div
          style={{
            fontSize: 13,
            color: 'var(--text-dim)',
            lineHeight: 1.75,
            marginBottom: 14,
          }}
        >
          {hint}
        </div>
      )}

      <div className="label">接口协议</div>
      <div className="segment" style={{ marginBottom: 14 }}>
        {(Object.keys(AI_PROTOCOL_LABELS) as AIProtocol[]).map((p) => (
          <button
            key={p}
            type="button"
            className={protocol === p ? 'on' : ''}
            onClick={() => {
              setProtocol(p)
              // 换协议时给个更可能的默认地址与模型
              if (p === 'anthropic') {
                if (baseUrl.includes('openai.com')) setBaseUrl('https://api.anthropic.com/v1')
                if (model === 'gpt-4o-mini') setModel('claude-sonnet-4-20250514')
              } else {
                if (baseUrl.includes('anthropic.com')) setBaseUrl('https://api.openai.com/v1')
                if (model.startsWith('claude')) setModel('gpt-4o-mini')
              }
            }}
          >
            {AI_PROTOCOL_LABELS[p]}
          </button>
        ))}
      </div>

      <label className="label" htmlFor="ai-base-url">接口地址 Base URL</label>
      <input
        id="ai-base-url"
        className="input"
        value={baseUrl}
        onChange={(e) => setBaseUrl(e.target.value)}
        placeholder={
          protocol === 'anthropic'
            ? 'https://api.anthropic.com/v1'
            : 'https://api.openai.com/v1'
        }
      />
      {urlError && <small role="alert" style={{ color: 'var(--warn)' }}>{urlError}</small>}
      <small>API Key 会直接发送到这个接口。远程接口请使用 HTTPS。</small>

      <label className="label" htmlFor="ai-api-key" style={{ marginTop: 12 }}>API Key</label>
      <input
        id="ai-api-key"
        className="input"
        type="password"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        placeholder="sk-..."
      />

      <label className="label" htmlFor="ai-model" style={{ marginTop: 12 }}>模型</label>
      <input
        id="ai-model"
        className="input"
        value={model}
        onChange={(e) => setModel(e.target.value)}
        placeholder={protocol === 'anthropic' ? 'claude-sonnet-4-20250514' : 'gpt-4o-mini'}
      />

      <div style={{ display: 'flex', gap: 9, marginTop: 14, flexWrap: 'wrap' }}>
        <button
          className="btn btn-primary"
          disabled={!apiKey.trim() || !baseUrl.trim() || !model.trim()}
          onClick={submit}
        >
          {saveLabel}
        </button>
        {onCancel && (
          <button className="btn btn-ghost" onClick={onCancel}>
            取消
          </button>
        )}
      </div>
    </div>
  )
}
