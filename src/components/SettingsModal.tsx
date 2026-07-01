import { useState } from 'react'
import { useStore } from '../store'

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const settings = useStore((s) => s.settings)
  const setSettings = useStore((s) => s.setSettings)
  const [key, setKey] = useState(settings.apiKey)

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Intelligence &amp; privacy</h2>
        <p className="note">Where your data lives, and what (if anything) leaves this app.</p>

        <div className="privacy-box">
          <b>By default, nothing leaves your browser.</b> Your answers, your
          directions, and your full network — names, emails, companies — are
          stored only in this browser's local storage. No server, no analytics,
          no sync.
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Claude-powered enrichment</div>
            <div className="note">Sharper industry &amp; role classification, and a warmer North Star.</div>
          </div>
          <button
            className={`switch ${settings.aiEnabled ? 'on' : ''}`}
            onClick={() => setSettings({ aiEnabled: !settings.aiEnabled })}
            aria-label="Toggle Claude enrichment"
          />
        </div>

        {settings.aiEnabled && (
          <>
            <div className="privacy-box">
              <b>What this sends, when you ask for it:</b> your connections'
              <i> company and job title</i> (plus an anonymous id — never names
              or emails) for classification, and your Discover answers for
              North Star synthesis. Data goes to the Anthropic API using your
              own key, from your browser. Turn this off anytime; nothing is
              sent automatically.
            </div>
            <label style={{ fontSize: 13, fontWeight: 600 }}>
              Anthropic API key
              <input
                className="field"
                style={{ marginTop: 6 }}
                type="password"
                placeholder="sk-ant-..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                onBlur={() => setSettings({ apiKey: key })}
              />
            </label>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
          <button className="btn primary" onClick={() => { setSettings({ apiKey: key }); onClose() }}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
