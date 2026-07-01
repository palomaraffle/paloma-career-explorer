import { useEffect, useState } from 'react'
import { useStore } from '../store'

export default function NorthStarBar() {
  const northStar = useStore((s) => s.selfModel.northStar)
  const setNorthStar = useStore((s) => s.setNorthStar)
  const [draft, setDraft] = useState(northStar)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!editing) setDraft(northStar)
  }, [northStar, editing])

  return (
    <header className="northstar-bar">
      <span className="northstar-label">North Star</span>
      <input
        className={`northstar-text ${!draft ? 'empty' : ''}`}
        value={draft}
        placeholder="Still forming — it will appear here as you answer questions in Discover, and you can edit it anytime."
        onChange={(e) => setDraft(e.target.value)}
        onFocus={() => setEditing(true)}
        onBlur={() => {
          setEditing(false)
          if (draft !== northStar) setNorthStar(draft, true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
      />
    </header>
  )
}
