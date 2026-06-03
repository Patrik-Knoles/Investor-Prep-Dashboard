import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function useWindowSize() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280)
  useEffect(() => {
    const handle = () => setW(window.innerWidth)
    window.addEventListener('resize', handle)
    return () => window.removeEventListener('resize', handle)
  }, [])
  return w
}

const dashboards = [
  {
    id: 'eic',
    path: '/eic',
    title: 'EIC Emergency Intelligence Console',
    subtitle: 'Real-time emergency response & occupant safety monitoring',
    badge: 'LIVE MONITORING',
    badgeColor: '#e53e3e',
    accent: '#e53e3e',
    bgGradient: 'linear-gradient(135deg, #0d1628 0%, #1a0a0a 100%)',
    borderColor: '#e53e3e',
    image: '/images/EIC Emergency Intellignece Console Dashboard.png',
    audience: 'First Responders, EMS, Public Safety, Property Operators',
    purpose: 'Real-time incident verification, response coordination, occupant safety, and environmental awareness.',
    stats: [
      { label: 'Active Alerts', value: '3' },
      { label: 'Units Monitored', value: '1,207' },
      { label: 'Response Time', value: '02:14' },
    ],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
  },
  {
    id: 'institutional',
    path: '/institutional',
    title: 'ILIP™ Portfolio Intelligence Console',
    subtitle: 'Portfolio-wide infrastructure intelligence & deployment analytics',
    badge: 'LIVE ANALYTICS',
    badgeColor: '#0f6fff',
    accent: '#0f6fff',
    bgGradient: 'linear-gradient(135deg, #060d1a 0%, #061830 100%)',
    borderColor: '#0f6fff',
    image: '/images/Institutional Intelligence Console Dashboard Mockup.png',
    audience: 'Banks, Capital Partners, Institutional Investors, ILIP Portfolio Stakeholders',
    purpose: 'Portfolio-wide intelligence, deployment oversight, infrastructure performance, ESG/CRA alignment, and capital accountability.',
    stats: [
      { label: 'ILIP Properties', value: '128' },
      { label: 'Residents', value: '24,560' },
      { label: 'Infra Value', value: '$12.5B' },
    ],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
  },
  {
    id: 'portfolio',
    path: '/portfolio',
    title: 'Portfolio Intelligence Dashboard',
    subtitle: 'Human-centric impact metrics & capital deployment overview',
    badge: 'Q1 2026 REPORT',
    badgeColor: '#0e9f6e',
    accent: '#0e9f6e',
    bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)',
    borderColor: '#0e9f6e',
    image: '/images/Portfolio Dashboard Image.png',
    audience: 'Real Estate Developers, Housing Operators, Property Owners & Municipal Housing Partners',
    purpose: 'Portfolio performance, impact measurement, housing stability outcomes, certification status, and capital deployment visibility.',
    stats: [
      { label: 'Properties', value: '82' },
      { label: 'Social Impact Score', value: '84%' },
      { label: 'Total Properties', value: '12,458' },
    ],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
  },
]

const AudienceIcon = ({ color }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3.5" stroke={color} strokeWidth="1.7"/>
    <path d="M2 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5" stroke={color} strokeWidth="1.7" strokeLinecap="round"/>
    <circle cx="17" cy="7" r="2.5" stroke={color} strokeWidth="1.4"/>
    <path d="M17 14c2.5 0 5 1.5 5 7" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
  </svg>
)

const PurposeIcon = ({ color }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.7"/>
    <circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth="1.4"/>
    <circle cx="12" cy="12" r="1.5" fill={color}/>
    <line x1="12" y1="3" x2="12" y2="6" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="12" y1="18" x2="12" y2="21" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="3" y1="12" x2="6" y2="12" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="18" y1="12" x2="21" y2="12" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
  </svg>
)

export default function Home() {
  const navigate = useNavigate()
  const w = useWindowSize()

  const isMobile  = w < 640
  const isTablet  = w >= 640 && w < 1024
  const isDesktop = w >= 1024

  const px = isMobile ? '16px' : isTablet ? '24px' : '40px'

  // grid: 1 col mobile, 2 col tablet, 3 col desktop
  const gridCols = isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #060d1a 0%, #0a1628 50%, #060d1a 100%)',
      color: '#e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
    }}>

      {/* ── Watermark ── */}
      <div style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 0,
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="220">` +
          `<text x="270" y="110" text-anchor="middle" dominant-baseline="middle"` +
          ` transform="rotate(-35 270 110)" font-size="12" font-weight="600"` +
          ` fill="white" fill-opacity="0.075" font-family="system-ui,Arial,sans-serif"` +
          ` letter-spacing="2">Property of Providence Wave Group&#x2122; &#x2013; Confidential</text>` +
          `</svg>`
        )}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '540px 220px',
      }} />

      {/* ── Header ── */}
      <header style={{
        borderBottom: '1px solid #1a2d4a',
        background: '#060d1a',
        padding: `0 ${px}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: isMobile ? '56px' : '68px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '14px' }}>
          <img
            src="/images/betti-logo.png"
            alt="Betti"
            style={{ height: isMobile ? '32px' : '42px', width: isMobile ? '32px' : '42px', objectFit: 'contain' }}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: isMobile ? '15px' : '17px', color: '#fff', letterSpacing: '0.02em' }}>
              Betti<sup style={{ fontSize: '9px', color: '#7090b0' }}>TM</sup>
            </div>
            {!isMobile && (
              <div style={{ fontSize: '11px', color: '#4a6fa5', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Intelligence Platform
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{
            width: '7px', height: '7px', borderRadius: '50%', background: '#38a169',
            display: 'inline-block', flexShrink: 0,
          }} />
          <span style={{ fontSize: isMobile ? '10px' : '12px', color: '#38a169', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
            {isMobile ? 'OPERATIONAL' : 'ALL SYSTEMS OPERATIONAL'}
          </span>
        </div>
      </header>

      {/* ── Hero ── */}
      <div style={{ textAlign: 'center', padding: `${isMobile ? '36px' : '64px'} ${px} ${isMobile ? '24px' : '32px'}`, position: 'relative', zIndex: 1 }}>
        {!isMobile && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(15,111,255,0.1)', border: '1px solid rgba(15,111,255,0.3)',
            borderRadius: '20px', padding: '6px 16px', marginBottom: '24px',
            fontSize: '12px', color: '#4dabf7', letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4dabf7', display: 'inline-block' }} />
            Betti Environmental Intelligence Infrastructure™
          </div>
        )}
        <h1 style={{
          fontSize: isMobile ? '26px' : isTablet ? '36px' : 'clamp(32px, 4vw, 48px)',
          fontWeight: 700, color: '#f0f4ff',
          marginBottom: '14px', letterSpacing: '-0.02em', lineHeight: 1.15,
        }}>
          Intelligence Dashboard Suite
        </h1>
        <p style={{
          fontSize: isMobile ? '14px' : '16px', color: '#718096',
          maxWidth: isMobile ? '100%' : '560px',
          margin: '0 auto', lineHeight: 1.7,
        }}>
          Select a dashboard below to access real-time analytics, emergency response coordination, and portfolio intelligence.
        </p>
      </div>

      {/* ── Disclaimer Banner ── */}
      <div style={{ maxWidth: '1300px', width: '100%', margin: '0 auto', padding: `0 ${px}`, position: 'relative', zIndex: 1 }}>
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: isMobile ? '12px' : '16px',
          background: 'rgba(15,111,255,0.07)',
          border: '1px solid rgba(15,111,255,0.35)',
          borderRadius: '10px',
          padding: isMobile ? '14px 16px' : '18px 22px',
        }}>
          {!isMobile && (
            <div style={{
              flexShrink: 0, width: '34px', height: '34px', borderRadius: '50%',
              background: 'rgba(15,111,255,0.15)', border: '1px solid rgba(15,111,255,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#4dabf7" strokeWidth="1.8"/>
                <line x1="12" y1="8" x2="12" y2="8.5" stroke="#4dabf7" strokeWidth="2.2" strokeLinecap="round"/>
                <line x1="12" y1="11" x2="12" y2="16" stroke="#4dabf7" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
          )}
          <div>
            <div style={{
              fontSize: '11px', fontWeight: 700, color: '#4dabf7',
              letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              {isMobile && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" stroke="#4dabf7" strokeWidth="1.8"/>
                  <line x1="12" y1="8" x2="12" y2="8.5" stroke="#4dabf7" strokeWidth="2.2" strokeLinecap="round"/>
                  <line x1="12" y1="11" x2="12" y2="16" stroke="#4dabf7" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              )}
              Scoring Model Integration Disclaimer
            </div>
            <p style={{ fontSize: isMobile ? '12px' : '13px', color: '#8aa8c8', lineHeight: 1.65, margin: 0 }}>
              The Social Impact Score (SIS) and the Housing Stability Index (HSI) are distinct models that have been combined into one total impact score.{' '}
              HSI has been absorbed into the SIS to provide a unified, comprehensive view of social impact and housing stability across the Betti ecosystem.
            </p>
          </div>
        </div>
      </div>

      {/* ── Dashboard Cards ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: gridCols,
        gap: isMobile ? '20px' : '28px',
        padding: `${isMobile ? '24px' : '32px'} ${px} ${isMobile ? '48px' : '80px'}`,
        maxWidth: '1300px',
        margin: '0 auto',
        width: '100%',
        position: 'relative',
        zIndex: 1,
      }}>
        {dashboards.map((d, i) => (
          <DashboardCard key={d.id} dashboard={d} index={i} isMobile={isMobile} isTablet={isTablet} onClick={() => navigate(d.path)} />
        ))}
      </div>

      {/* ── Footer ── */}
      <footer style={{
        marginTop: 'auto', borderTop: '1px solid #1a2d4a',
        padding: `${isMobile ? '14px' : '20px'} ${px} ${isMobile ? '10px' : '16px'}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
        background: '#060d1a',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: isMobile ? '6px' : '0',
          width: '100%',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/images/betti-logo.png" alt="Betti" style={{ height: '26px', width: '26px', objectFit: 'contain' }} />
            <span style={{ fontSize: isMobile ? '11px' : '12px', color: '#4a6fa5' }}>
              © 2026 Betti Environmental Intelligence Infrastructure™. All rights reserved.
            </span>
          </div>
          <span style={{ fontSize: '11px', color: '#2d4a6a' }}>v2.4.1 · Confidential</span>
        </div>
        <div style={{ fontSize: '10px', color: '#6b90b0', letterSpacing: '0.04em' }}>
          Property of Providence Wave Group™ – Confidential
        </div>
      </footer>
    </div>
  )
}

function DashboardCard({ dashboard: d, index, isMobile, isTablet, onClick }) {
  const isLight   = d.id === 'portfolio'
  const mutedText = isLight ? '#4a5568' : '#637d9a'
  const divider   = isLight ? '#e2e8f0' : '#1a2d4a'
  const cardPad   = isMobile ? '16px' : '24px'
  const imgH      = isMobile ? '160px' : '200px'

  return (
    <div
      onClick={onClick}
      style={{
        background: isLight ? '#fff' : d.bgGradient,
        border: `1px solid ${isLight ? '#e2e8f0' : d.borderColor + '40'}`,
        borderRadius: '16px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
        animation: `slide-in 0.5s ease ${index * 0.12}s both`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-6px)'
        e.currentTarget.style.boxShadow = `0 20px 50px ${d.accent}25`
        e.currentTarget.style.borderColor = d.accent + '80'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.borderColor = isLight ? '#e2e8f0' : d.borderColor + '40'
      }}
    >
      {/* Preview image */}
      <div style={{ position: 'relative', overflow: 'hidden', height: imgH, background: '#000' }}>
        <img
          src={d.image}
          alt={d.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', opacity: 0.9 }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: `linear-gradient(to bottom, transparent 50%, ${isLight ? '#fff' : '#0d1628'} 100%)`,
        }} />
        <div style={{
          position: 'absolute', top: '10px', left: '10px',
          background: d.badgeColor,
          borderRadius: '4px', padding: '3px 10px',
          fontSize: '10px', fontWeight: 700, color: '#fff', letterSpacing: '0.1em',
        }}>
          {d.badge}
        </div>
      </div>

      {/* Card content */}
      <div style={{ padding: cardPad }}>

        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            flexShrink: 0, width: isMobile ? '40px' : '48px', height: isMobile ? '40px' : '48px',
            borderRadius: '12px',
            background: d.accent + '18', border: `1px solid ${d.accent}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: d.accent,
          }}>
            {d.icon}
          </div>
          <div>
            <h2 style={{
              fontSize: isMobile ? '14px' : '15px', fontWeight: 700, lineHeight: 1.3,
              color: isLight ? '#1a202c' : '#f0f4ff', marginBottom: '4px',
            }}>{d.title}</h2>
            <p style={{ fontSize: '12px', color: isLight ? '#718096' : '#4a6fa5', lineHeight: 1.5 }}>
              {d.subtitle}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: divider, marginBottom: '14px' }} />

        {/* Audience */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div style={{
            flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%',
            background: d.accent + '12', border: `1px solid ${d.accent}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px',
          }}>
            <AudienceIcon color={d.accent} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: d.accent, letterSpacing: '0.04em', marginBottom: '3px' }}>
              Audience
            </div>
            <div style={{ fontSize: isMobile ? '12px' : '12.5px', color: mutedText, lineHeight: 1.55 }}>
              {d.audience}
            </div>
          </div>
        </div>

        {/* Purpose */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{
            flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%',
            background: d.accent + '12', border: `1px solid ${d.accent}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px',
          }}>
            <PurposeIcon color={d.accent} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: d.accent, letterSpacing: '0.04em', marginBottom: '3px' }}>
              Purpose
            </div>
            <div style={{ fontSize: isMobile ? '12px' : '12.5px', color: mutedText, lineHeight: 1.55 }}>
              {d.purpose}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1px', background: isLight ? '#e2e8f0' : '#1a2d4a',
          borderRadius: '10px', overflow: 'hidden', marginBottom: '16px',
        }}>
          {d.stats.map(s => (
            <div key={s.label} style={{
              background: isLight ? '#f7fafc' : '#0d1628',
              padding: isMobile ? '10px 6px' : '12px 8px', textAlign: 'center',
            }}>
              <div style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: 700, color: d.accent, marginBottom: '2px' }}>{s.value}</div>
              <div style={{ fontSize: '9px', color: isLight ? '#a0aec0' : '#3d5a7a', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.3 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button style={{
          width: '100%', padding: isMobile ? '11px' : '12px',
          background: d.accent, color: '#fff', border: 'none',
          borderRadius: '8px', fontSize: '13px', fontWeight: 600,
          cursor: 'pointer', letterSpacing: '0.04em',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          transition: 'opacity 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          Open Dashboard
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </div>
    </div>
  )
}