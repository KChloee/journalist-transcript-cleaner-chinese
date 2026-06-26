import { useState } from 'react'
import { InputBox } from './components/InputBox'
import { OutputPanel, OutputSection } from './components/OutputPanel'
import { cleanText } from './utils/cleanText'
import { addPunctuation } from './utils/addPunctuation'
import { summarize } from './utils/summarize'
import './App.css'

interface OutputState {
  cleaned: string
  punctuated: string
  summary: string
}

const EMPTY_OUTPUT: OutputState = { cleaned: '', punctuated: '', summary: '' }

function App() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<OutputState>(EMPTY_OUTPUT)

  const bestSource = output.punctuated || output.cleaned || input

  const handleClean = () => {
    setOutput((prev) => ({ ...prev, cleaned: cleanText(input) }))
  }

  const handlePunctuate = () => {
    const source = output.cleaned || input
    setOutput((prev) => ({ ...prev, punctuated: addPunctuation(source) }))
  }

  const handleSummarize = () => {
    setOutput((prev) => ({ ...prev, summary: summarize(bestSource) }))
  }

  const handleReset = () => {
    setOutput(EMPTY_OUTPUT)
  }

  const sections: OutputSection[] = [
    {
      id: 'cleaned',
      title: '去除口语赘词',
      subtitle: '已移除填充词与重复表达',
      content: output.cleaned,
    },
    {
      id: 'punctuated',
      title: '添加标点断句',
      subtitle: '口语转书面，自动加标点',
      content: output.punctuated,
    },
    {
      id: 'summary',
      title: '内容摘要',
      subtitle: '核心要点提取',
      content: output.summary,
    },
  ]

  const hasOutput = Object.values(output).some((v) => v.length > 0)

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1>记者采访稿整理工具</h1>
            <p className="header-desc">专为中文口语采访稿设计 · 去除赘词 · 添加标点 · 生成摘要</p>
          </div>
          {hasOutput && (
            <button className="reset-btn" onClick={handleReset}>
              清空结果
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        <section className="left-pane">
          <InputBox value={input} onChange={setInput} />

          <div className="action-list">
            <ActionButton
              label="① 去除口语赘词"
              description={'移除「然后」「就是」「嗯」等口语填充词'}
              disabled={!input.trim()}
              onClick={handleClean}
            />
            <ActionButton
              label="② 添加标点断句"
              description="自动加逗号、句号，划分段落"
              disabled={!input.trim()}
              onClick={handlePunctuate}
            />
            <ActionButton
              label="③ 生成内容摘要"
              description="提取 3–6 条核心要点"
              disabled={!input.trim()}
              onClick={handleSummarize}
            />
          </div>

          <div className="pipeline-hint">
            可单独使用每个功能，也可按 ①②③ 顺序依次处理
          </div>
        </section>

        <section className="right-pane">
          <OutputPanel sections={sections} />
        </section>
      </main>
    </div>
  )
}

interface ActionButtonProps {
  label: string
  description: string
  disabled: boolean
  onClick: () => void
}

function ActionButton({ label, description, disabled, onClick }: ActionButtonProps) {
  return (
    <button className="action-btn" disabled={disabled} onClick={onClick}>
      <span className="action-label">{label}</span>
      <span className="action-desc">{description}</span>
    </button>
  )
}

export default App
