import { useState, useEffect } from 'react'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  useEffect(() => {
    const handle = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handle)
    return () => window.removeEventListener('resize', handle)
  }, [])
  return isMobile
}

export default function MobileGate({ children }) {
  const isMobile = useIsMobile()

  if (!isMobile) return children

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #060d1a 0%, #0a1628 60%, #060d1a 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 24px',
      textAlign: 'center',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <img
        src="/images/betti-logo-black.png"
        alt="Betti"
        style={{ width: '180px', height: '180px', objectFit: 'contain', marginBottom: '32px' }}
      />

      <div style={{
        width: '56px', height: '56px', borderRadius: '50%',
        background: 'rgba(15,111,255,0.1)', border: '1px solid rgba(15,111,255,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '24px',
      }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <rect x="5" y="2" width="14" height="20" rx="2" stroke="#4dabf7" strokeWidth="1.7"/>
          <line x1="9" y1="7" x2="15" y2="7" stroke="#4dabf7" strokeWidth="1.4" strokeLinecap="round"/>
          <line x1="9" y1="11" x2="15" y2="11" stroke="#4dabf7" strokeWidth="1.4" strokeLinecap="round"/>
          <circle cx="12" cy="17" r="1.2" fill="#4dabf7"/>
        </svg>
      </div>

      <h1 style={{
        fontSize: '20px', fontWeight: 700, color: '#f0f4ff',
        marginBottom: '12px', letterSpacing: '-0.01em', lineHeight: 1.3,
      }}>
        Desktop Access Only
      </h1>

      <p style={{
        fontSize: '14px', color: '#718096', lineHeight: 1.7,
        maxWidth: '300px', marginBottom: '32px',
      }}>
        This platform cannot be viewed on a mobile device. Please access it from a desktop computer or laptop.
      </p>

      <div style={{
        background: 'rgba(15,111,255,0.07)',
        border: '1px solid rgba(15,111,255,0.25)',
        borderRadius: '10px',
        padding: '14px 20px',
        display: 'flex', alignItems: 'center', gap: '12px',
        maxWidth: '300px',
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <rect x="2" y="3" width="20" height="14" rx="2" stroke="#4dabf7" strokeWidth="1.6"/>
          <line x1="8" y1="21" x2="16" y2="21" stroke="#4dabf7" strokeWidth="1.6" strokeLinecap="round"/>
          <line x1="12" y1="17" x2="12" y2="21" stroke="#4dabf7" strokeWidth="1.6" strokeLinecap="round"/>
        </svg>
        <span style={{ fontSize: '13px', color: '#8aa8c8', lineHeight: 1.5, textAlign: 'left' }}>
          For the best experience, open this link on a desktop or laptop computer.
        </span>
      </div>

      <div style={{ marginTop: '48px', fontSize: '11px', color: '#2d4a6a', letterSpacing: '0.04em' }}>
        Property of Providence Wave Group™ – Confidential
      </div>
    </div>
  )
}
