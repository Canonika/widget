export function injectStyles(theme: 'light' | 'dark'): void {
  if (document.getElementById('canonika-widget-styles')) return

  const style = document.createElement('style')
  style.id = 'canonika-widget-styles'
  style.textContent = getStyles(theme)
  document.head.appendChild(style)
}

function getStyles(theme: 'light' | 'dark'): string {
  const t = theme === 'dark'
    ? { bg: '#1a1a2e', bgHover: '#16213e', border: '#333', text: '#e0e0e0', textMuted: '#999', shadow: 'rgba(0,0,0,0.4)', accent: '#00d4aa' }
    : { bg: '#ffffff', bgHover: '#f7f8fa', border: '#e2e8f0', text: '#1a202c', textMuted: '#718096', shadow: 'rgba(0,0,0,0.1)', accent: '#0066cc' }

  return `
.cnk-widget { position: relative; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.cnk-input {
  width: 100%; padding: 10px 12px; font-size: 14px; border: 1px solid ${t.border};
  border-radius: 8px; background: ${t.bg}; color: ${t.text}; outline: none;
  transition: border-color 0.2s, box-shadow 0.2s; box-sizing: border-box;
}
.cnk-input:focus { border-color: ${t.accent}; box-shadow: 0 0 0 3px ${t.accent}33; }
.cnk-input::placeholder { color: ${t.textMuted}; }
.cnk-dropdown {
  position: absolute; top: 100%; left: 0; right: 0; margin-top: 4px;
  background: ${t.bg}; border: 1px solid ${t.border}; border-radius: 8px;
  box-shadow: 0 4px 12px ${t.shadow}; z-index: 9999; max-height: 280px;
  overflow-y: auto; display: none;
}
.cnk-dropdown.cnk-open { display: block; animation: cnk-fade-in 0.15s ease; }
@keyframes cnk-fade-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
.cnk-item {
  padding: 10px 12px; cursor: pointer; border-bottom: 1px solid ${t.border};
  transition: background 0.1s;
}
.cnk-item:last-child { border-bottom: none; }
.cnk-item:hover, .cnk-item.cnk-active { background: ${t.bgHover}; }
.cnk-item-title { font-size: 14px; font-weight: 500; color: ${t.text}; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cnk-item-sub { font-size: 12px; color: ${t.textMuted}; margin: 2px 0 0; }
.cnk-badge { display: inline-block; font-size: 10px; padding: 1px 6px; border-radius: 4px; font-weight: 600; margin-left: 6px; }
.cnk-badge-ativa { background: #c6f6d5; color: #22543d; }
.cnk-badge-inativa { background: #fed7d7; color: #742a2a; }
.cnk-footer {
  text-align: center; padding: 6px; font-size: 10px; color: ${t.textMuted};
  border-top: 1px solid ${t.border};
}
.cnk-footer a { color: ${t.accent}; text-decoration: none; }
.cnk-loading { padding: 12px; text-align: center; color: ${t.textMuted}; font-size: 13px; }
`
}
