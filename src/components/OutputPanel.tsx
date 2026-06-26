import React, { useState } from 'react'

export interface OutputSection {
  id: string
  title: string
  subtitle: string
  content: string
}

interface OutputPanelProps {
  sections: OutputSection[]
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  return (
    <button className="copy-btn" onClick={handleCopy} title="复制">
      {copied ? '已复制' : '复制'}
    </button>
  )
}

export const OutputPanel: React.FC<OutputPanelProps> = ({ sections }) => {
  const active = sections.filter((s) => s.content.trim().length > 0)

  if (active.length === 0) {
    return (
      <div className="output-panel empty-state">
        <p>点击左侧按钮后，处理结果将显示在此处</p>
      </div>
    )
  }

  return (
    <div className="output-panel">
      {sections.map((section) =>
        section.content.trim() ? (
          <div key={section.id} className="output-section">
            <div className="section-header">
              <div className="section-titles">
                <span className="section-title">{section.title}</span>
                <span className="section-subtitle">{section.subtitle}</span>
              </div>
              <CopyButton text={section.content} />
            </div>
            <div className="section-content">
              {section.content.split('\n').map((line, i) =>
                line.trim() ? <p key={i}>{line}</p> : <br key={i} />
              )}
            </div>
          </div>
        ) : null
      )}
    </div>
  )
}
