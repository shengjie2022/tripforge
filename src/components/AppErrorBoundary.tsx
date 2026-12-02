import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State { failed: boolean }

/** 防止外部数据或浏览器缓存损坏时整个页面无提示地消失。 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('行程页面渲染失败', error, info.componentStack)
  }

  render(): ReactNode {
    if (this.state.failed) {
      const cityId = new URLSearchParams(window.location.search).get('city') ?? ''
      const customCity = cityId.startsWith('ai:') ? cityId.slice(3) : ''
      return (
        <main className="app" role="alert" style={{ padding: 32 }}>
          <h1>行程暂时无法显示</h1>
          <p>请刷新页面重试。如果只在某个 AI 城市发生，可以重置该城市资料后重新生成。</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>刷新页面</button>
          {customCity && <button className="btn" onClick={() => {
            try {
              localStorage.removeItem(`tripforge.ai.pack.v2.${customCity}`)
              localStorage.removeItem(`tripforge.ai.pack.v1.${customCity}`)
            } catch { /* 存储不可用 */ }
            window.location.reload()
          }}>重置此城市资料</button>}
        </main>
      )
    }
    return this.props.children
  }
}
