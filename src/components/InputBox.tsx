import React from 'react'

interface InputBoxProps {
  value: string
  onChange: (value: string) => void
}

export const InputBox: React.FC<InputBoxProps> = ({ value, onChange }) => {
  return (
    <div className="input-box">
      <label htmlFor="transcript-input" className="field-label">
        原始采访文字稿
      </label>
      <textarea
        id="transcript-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`在此粘贴原始口语采访稿……\n\n例如：\n然后我就觉得嗯这个问题啊其实挺复杂的就是因为你知道吗不同的人看法不一样然后有些人觉得这是好事有些人觉得不是好事然后呢我个人的看法就是……`}
        rows={16}
        spellCheck={false}
      />
      <div className="char-count">{value.length} 字符</div>
    </div>
  )
}
