import { useNavigate } from 'react-router-dom'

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
    stats: [
      { label: 'Active Alerts', value: '3' },
      { label: 'Units Monitored', value: '1,207' },
      { label: 'Response Time', value: '02:14' },
    ],
    description: 'AI-powered emergency detection with occupant tracking, floor plan visualization, responder coordination, and environmental monitoring.',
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
    title: 'Institutional Intelligence Console',
    subtitle: 'Portfolio-wide infrastructure intelligence & deployment analytics',
    badge: 'LIVE ANALYTICS',
    badgeColor: '#0f6fff',
    accent: '#0f6fff',
    bgGradient: 'linear-gradient(135deg, #060d1a 0%, #061830 100%)',
    borderColor: '#0f6fff',
    image: '/images/Institutional Intelligence Console Dashboard Mockup.png',
    stats: [
      { label: 'LI²FT Properties', value: '128' },
      { label: 'Residents', value: '24,560' },
      { label: 'Infra Value', value: '$12.5B' },
    ],
    description: 'Nationwide property intelligence with AI deployment tracking, occupancy analytics, infrastructure valuation, and sustainability performance.',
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
    stats: [
      { label: 'Properties', value: '82' },
      { label: 'Social Impact Score', value: '84%' },
      { label: 'Total Properties', value: '12,458' },
    ],
    description: 'Comprehensive portfolio view covering social impact, capital stacking, ESAP metrics, property performance, and community health outcomes.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
    ),
  },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #060d1a 0%, #0a1628 50%, #060d1a 100%)',
      color: '#e2e8f0',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid #1a2d4a',
        background: 'rgba(6,13,26,0.95)',
        backdropFilter: 'blur(12px)',
        padding: '0 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '68px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img
            src="/images/Betti Logo TM.png"
            alt="Betti"
            style={{ height: '42px', width: '42px', objectFit: 'contain' }}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: '17px', color: '#fff', letterSpacing: '0.02em' }}>
              Betti<sup style={{ fontSize: '10px', color: '#7090b0' }}>TM</sup>
            </div>
            <div style={{ fontSize: '11px', color: '#4a6fa5', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Intelligence Platform
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%', background: '#38a169',
            display: 'inline-block', animation: 'blink 2s ease-in-out infinite',
          }} />
          <span style={{ fontSize: '12px', color: '#38a169', letterSpacing: '0.06em' }}>ALL SYSTEMS OPERATIONAL</span>
        </div>
      </header>

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '64px 40px 40px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(15,111,255,0.1)', border: '1px solid rgba(15,111,255,0.3)',
          borderRadius: '20px', padding: '6px 16px', marginBottom: '24px',
          fontSize: '12px', color: '#4dabf7', letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4dabf7', display: 'inline-block' }} />
          Betti Environmental Intelligence Infrastructure™
        </div>
        <h1 style={{
          fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700, color: '#f0f4ff',
          marginBottom: '16px', letterSpacing: '-0.02em', lineHeight: 1.15,
        }}>
          Intelligence Dashboard Suite
        </h1>
        <p style={{
          fontSize: '16px', color: '#718096', maxWidth: '560px',
          margin: '0 auto 48px', lineHeight: 1.7,
        }}>
          Select a dashboard below to access real-time analytics, emergency response coordination, and portfolio intelligence.
        </p>
      </div>

      {/* Dashboard Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '28px',
        padding: '0 40px 80px',
        maxWidth: '1300px',
        margin: '0 auto',
        width: '100%',
      }}>
        {dashboards.map((d, i) => (
          <DashboardCard key={d.id} dashboard={d} index={i} onClick={() => navigate(d.path)} />
        ))}
      </div>

      {/* Footer */}
      <footer style={{
        marginTop: 'auto', borderTop: '1px solid #1a2d4a',
        padding: '24px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(6,13,26,0.8)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src="/images/Betti Logo TM.png" alt="Betti" style={{ height: '28px', width: '28px', objectFit: 'contain' }} />
          <span style={{ fontSize: '12px', color: '#4a6fa5' }}>
            © 2026 Betti Environmental Intelligence Infrastructure™. All rights reserved.
          </span>
        </div>
        <span style={{ fontSize: '11px', color: '#2d4a6a' }}>v2.4.1 · Confidential</span>
      </footer>
    </div>
  )
}

function DashboardCard({ dashboard: d, index, onClick }) {
  const isLight = d.id === 'portfolio'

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
      <div style={{ position: 'relative', overflow: 'hidden', height: '200px', background: '#000' }}>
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
          position: 'absolute', top: '12px', left: '12px',
          background: d.badgeColor,
          borderRadius: '4px', padding: '3px 10px',
          fontSize: '10px', fontWeight: 700, color: '#fff',
          letterSpacing: '0.1em',
        }}>
          {d.badge}
        </div>
      </div>

      {/* Card content */}
      <div style={{ padding: '24px' }}>
        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '12px' }}>
          <div style={{
            flexShrink: 0, width: '48px', height: '48px', borderRadius: '12px',
            background: d.accent + '18', border: `1px solid ${d.accent}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: d.accent,
          }}>
            {d.icon}
          </div>
          <div>
            <h2 style={{
              fontSize: '15px', fontWeight: 700, lineHeight: 1.3,
              color: isLight ? '#1a202c' : '#f0f4ff', marginBottom: '4px',
            }}>{d.title}</h2>
            <p style={{ fontSize: '12px', color: isLight ? '#718096' : '#4a6fa5', lineHeight: 1.5 }}>
              {d.subtitle}
            </p>
          </div>
        </div>

        {/* Description */}
        <p style={{
          fontSize: '13px', color: isLight ? '#4a5568' : '#637d9a',
          lineHeight: 1.65, marginBottom: '20px',
        }}>
          {d.description}
        </p>

        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1px', background: isLight ? '#e2e8f0' : '#1a2d4a',
          borderRadius: '10px', overflow: 'hidden', marginBottom: '20px',
        }}>
          {d.stats.map(s => (
            <div key={s.label} style={{
              background: isLight ? '#f7fafc' : '#0d1628',
              padding: '12px 8px', textAlign: 'center',
            }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: d.accent, marginBottom: '2px' }}>{s.value}</div>
              <div style={{ fontSize: '10px', color: isLight ? '#a0aec0' : '#3d5a7a', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button style={{
          width: '100%', padding: '12px',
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
