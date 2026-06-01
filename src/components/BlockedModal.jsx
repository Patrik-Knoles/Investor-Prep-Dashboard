export default function BlockedModal({ onClose }) {
  return (
    <div
      onClick={e => { e.stopPropagation(); onClose() }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 99999,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '40px 48px',
          textAlign: 'center',
          maxWidth: '400px',
          width: '90%',
          boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ margin: '0 auto' }}>
            <rect x="3" y="11" width="18" height="11" rx="2.5"
              fill="#1a56db" fillOpacity="0.12" stroke="#1a56db" strokeWidth="1.8"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"
              stroke="#1a56db" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="12" cy="16.5" r="1.4" fill="#1a56db"/>
          </svg>
        </div>
        <p style={{
          fontSize: '17px', fontWeight: 600, color: '#1a202c',
          lineHeight: 1.5, marginBottom: '28px',
        }}>
          You cannot view this at this time.
        </p>
        <button
          onClick={e => { e.stopPropagation(); onClose() }}
          style={{
            background: '#1a56db', color: '#ffffff',
            border: 'none', borderRadius: '8px',
            padding: '11px 32px', fontSize: '14px',
            fontWeight: 600, cursor: 'pointer',
            letterSpacing: '0.02em',
          }}
        >
          Close
        </button>
      </div>
    </div>
  )
}