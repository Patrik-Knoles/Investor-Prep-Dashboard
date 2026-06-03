import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BlockedModal from '../components/BlockedModal'

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280)
  useEffect(() => {
    const h = () => setW(window.innerWidth)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return w
}

const C = {
  bg:'#eef2f7', panel:'#ffffff', sidebar:'#0c1929', border:'#e2e8f0',
  border2:'#cbd5e0', blue:'#1a56db', green:'#059669', purple:'#6d28d9',
  orange:'#d97706', red:'#dc2626', teal:'#0694a2', text:'#1a202c',
  muted:'#64748b', light:'#94a3b8', dim:'#f8fafc', gold:'#d97706',
}

function Spark({ data, color, w=110, h=28, dots=false }) {
  const mn=Math.min(...data), mx=Math.max(...data), rng=mx-mn||1
  const pts2d = data.map((v,i)=>({ x:(i/(data.length-1))*w, y:h-((v-mn)/rng)*(h-4)-2 }))
  const pts = pts2d.map(p=>`${p.x},${p.y}`).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display:'block'}}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      {dots && pts2d.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="2.8" fill="#fff" stroke={color} strokeWidth="1.6"/>)}
    </svg>
  )
}

function CircleGauge({ value, max, sublabel, color, size=76 }) {
  const r=size/2-7, circ=2*Math.PI*r, pct=value/max
  return (
    <div style={{position:'relative',width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border2} strokeWidth="6"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${circ*pct} ${circ*(1-pct)}`} strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`}/>
      </svg>
      <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'1px'}}>
        <span style={{fontSize:size>85?'18px':'14px',fontWeight:800,color,lineHeight:1}}>{value}</span>
        {sublabel&&<span style={{fontSize:'7px',color:C.muted,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.04em'}}>{sublabel}</span>}
      </div>
    </div>
  )
}

function DonutChart({ data, size=108, centerLabel, centerSub }) {
  let cum=0
  const ringW = size * 0.13          // ring thickness ~13% of size
  const outerR = size/2 - 2
  const innerR = outerR - ringW
  const cx=size/2, cy=size/2
  const slices=data.filter(d=>d.pct>0).map(d=>{
    const s=cum*2*Math.PI-Math.PI/2; cum+=d.pct/100; const e=cum*2*Math.PI-Math.PI/2
    const x1=cx+outerR*Math.cos(s), y1=cy+outerR*Math.sin(s)
    const x2=cx+outerR*Math.cos(e), y2=cy+outerR*Math.sin(e)
    const x3=cx+innerR*Math.cos(e), y3=cy+innerR*Math.sin(e)
    const x4=cx+innerR*Math.cos(s), y4=cy+innerR*Math.sin(s)
    const large=d.pct>50?1:0
    return {...d,path:`M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`}
  })
  const words = (centerSub||'').split(' ')
  const mid = Math.ceil(words.length/2)
  const line1 = words.slice(0,mid).join(' ')
  const line2 = words.slice(mid).join(' ')
  const fs = Math.round(size * 0.095)
  return (
    <div style={{position:'relative',width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((s,i)=><path key={i} d={s.path} fill={s.color} opacity="0.9"/>)}
        <text x={cx} y={cy - fs*0.6} textAnchor="middle" fill={C.text} fontSize={fs} fontWeight="800">{centerLabel}</text>
        <text x={cx} y={cy + fs*0.6} textAnchor="middle" fill={C.muted} fontSize={Math.round(fs*0.58)}>{line1}</text>
        {line2 && <text x={cx} y={cy + fs*1.4} textAnchor="middle" fill={C.muted} fontSize={Math.round(fs*0.58)}>{line2}</text>}
      </svg>
    </div>
  )
}

function PH({ title }) {
  return <div style={{padding:'6px 12px',borderBottom:`1px solid ${C.border}`,background:'#fafbff',fontSize:'10px',fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.06em'}}>{title}</div>
}
function VL({ label }) {
  return <span style={{fontSize:'9px',color:C.blue,cursor:'pointer',fontWeight:600}}>{label} →</span>
}
function KPICard({ title, children }) {
  return (
    <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden',display:'flex',flexDirection:'column'}}>
      <div style={{padding:'5px 9px',borderBottom:`1px solid ${C.border}`,background:'#fafbff',fontSize:'8.5px',fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.05em',lineHeight:1.3}}>{title}</div>
      <div style={{padding:'8px 9px',flex:1,display:'flex',flexDirection:'column',gap:'10px'}}>{children}</div>
    </div>
  )
}
function NavIcon({ type, active }) {
  const s = active ? '#ffffff' : '#7a9cc4'
  const icons = {
    home: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3l9 7.5V21a1 1 0 01-1 1H4a1 1 0 01-1-1V10.5z" stroke={s} strokeWidth="1.6" fill={active?s+'33':'none'} strokeLinejoin="round"/><rect x="9" y="13" width="6" height="9" rx="0.5" stroke={s} strokeWidth="1.4"/></svg>,
    building: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="2" y="3" width="14" height="19" rx="1" stroke={s} strokeWidth="1.5" fill={active?s+'22':'none'}/><rect x="16" y="8" width="6" height="14" rx="1" stroke={s} strokeWidth="1.5" fill={active?s+'22':'none'}/><line x1="6" y1="7" x2="6" y2="7.5" stroke={s} strokeWidth="1.8" strokeLinecap="round"/><line x1="10" y1="7" x2="10" y2="7.5" stroke={s} strokeWidth="1.8" strokeLinecap="round"/><line x1="6" y1="12" x2="6" y2="12.5" stroke={s} strokeWidth="1.8" strokeLinecap="round"/><line x1="10" y1="12" x2="10" y2="12.5" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
    target: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={s} strokeWidth="1.5"/><circle cx="12" cy="12" r="5" stroke={s} strokeWidth="1.3"/><circle cx="12" cy="12" r="1.5" fill={s}/><line x1="12" y1="3" x2="12" y2="6" stroke={s} strokeWidth="1.4" strokeLinecap="round"/><line x1="12" y1="18" x2="12" y2="21" stroke={s} strokeWidth="1.4" strokeLinecap="round"/><line x1="3" y1="12" x2="6" y2="12" stroke={s} strokeWidth="1.4" strokeLinecap="round"/><line x1="18" y1="12" x2="21" y2="12" stroke={s} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    hsi: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={s} strokeWidth="1.5"/><circle cx="12" cy="12" r="3.5" stroke={s} strokeWidth="1.3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M16.9 16.9l1.5 1.5M5.6 18.4l1.4-1.4M16.9 7.1l1.5-1.5" stroke={s} strokeWidth="1.3" strokeLinecap="round"/></svg>,
    people: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="7" r="3.5" stroke={s} strokeWidth="1.5"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7" stroke={s} strokeWidth="1.5" strokeLinecap="round"/><circle cx="17" cy="7" r="2.5" stroke={s} strokeWidth="1.3"/><path d="M17 14c2.5 0 5 1.5 5 7" stroke={s} strokeWidth="1.3" strokeLinecap="round"/></svg>,
    shield: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 2l8 3.5V12c0 5.5-8 10-8 10S4 17.5 4 12V5.5L12 2z" fill={active?s+'22':'none'} stroke={s} strokeWidth="1.6" strokeLinejoin="round"/><path d="M12 7v5M12 14.5v.5" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
    ops: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={s} strokeWidth="1.5"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke={s} strokeWidth="1.4"/></svg>,
    leaf: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M21 3C21 3 14 3 9 8c-2.5 2.5-3 6-3 9" stroke={s} strokeWidth="1.5" strokeLinecap="round"/><path d="M3 21c0-4 1-8 6-10 3-1.2 6-1 9-1" stroke={s} strokeWidth="1.5" strokeLinecap="round"/><path d="M9 15l-6 6" stroke={s} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    dollar: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={s} strokeWidth="1.5"/><path d="M12 6v12M9 9.5a3 3 0 013-1.5 3 3 0 013 1.5M15 14.5a3 3 0 01-3 1.5 3 3 0 01-3-1.5" stroke={s} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    cert: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="14" height="18" rx="1.5" stroke={s} strokeWidth="1.5" fill={active?s+'22':'none'}/><circle cx="17" cy="17" r="4" fill={active?s+'33':'none'} stroke={s} strokeWidth="1.4"/><polyline points="15.2,17 16.5,18.5 19,15.5" stroke={s} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><line x1="7" y1="8" x2="13" y2="8" stroke={s} strokeWidth="1.2" strokeLinecap="round"/><line x1="7" y1="12" x2="11" y2="12" stroke={s} strokeWidth="1.2" strokeLinecap="round"/></svg>,
    doc: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" fill={active?s+'22':'none'} stroke={s} strokeWidth="1.5" strokeLinejoin="round"/><polyline points="14,2 14,8 20,8" stroke={s} strokeWidth="1.4" strokeLinejoin="round"/><line x1="8" y1="13" x2="16" y2="13" stroke={s} strokeWidth="1.2" strokeLinecap="round"/><line x1="8" y1="17" x2="13" y2="17" stroke={s} strokeWidth="1.2" strokeLinecap="round"/></svg>,
    bell: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" fill={active?s+'22':'none'} stroke={s} strokeWidth="1.5" strokeLinejoin="round"/><path d="M13.73 21a2 2 0 01-3.46 0" stroke={s} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    settings: <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={s} strokeWidth="1.5"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke={s} strokeWidth="1.4"/></svg>,
  }
  return <span style={{display:'flex',alignItems:'center',justifyContent:'center',width:'20px',flexShrink:0}}>{icons[type]||null}</span>
}
function PillarIcon({ name, color }) {
  if(name==='BE SAFE') return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
      <path d="M12 2l8 3V11c0 5.5-8 10-8 10S4 16.5 4 11V5L12 2z" fill={color+'22'} stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
      <polyline points="9,12 11,14 15,10" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
  if(name==='BE HEALTHY') return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
      <path d="M12 21C12 21 3 14 3 8.5 3 5.4 5.4 3 8.5 3 10.2 3 11.7 3.8 12 5 12.3 3.8 13.8 3 15.5 3 18.6 3 21 5.4 21 8.5 21 14 12 21 12 21z" fill={color+'22'} stroke={color} strokeWidth="1.8"/>
      <polyline points="7,11 9,9 11,13 14,8 16,11" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
      <circle cx="8" cy="8" r="3" fill={color+'22'} stroke={color} strokeWidth="1.8"/>
      <circle cx="16" cy="8" r="3" fill={color+'22'} stroke={color} strokeWidth="1.8"/>
      <path d="M2 20c0-3 3-5 6-5s6 2 6 5" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M16 15c3 0 6 2 6 5" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  )
}

const NAV=[
  {label:'Portfolio Overview',  icon:'home',    active:true},
  {label:'Properties',          icon:'building'},
  {label:'IU Impact Units™',    icon:'target'},
  {label:'HSI™ & Impact',       icon:'hsi'},
  {label:'Residents',           icon:'people'},
  {label:'Risk & Safety',       icon:'shield'},
  {label:'Operations',          icon:'ops'},
  {label:'ESG / CSR / CRA',     icon:'leaf'},
  {label:'Capital & Funding',   icon:'dollar'},
  {label:'Impact Certification', icon:'cert'},
  {label:'Reports & Exports',   icon:'doc'},
  {label:'Alerts Center',       icon:'bell'},
  {label:'Settings',            icon:'settings'},
]
const FUND=[
  {label:'Municipal Grants (Impact)',amt:'$6.25M',pct:39,color:'#3b82f6'},
  {label:'Bank CRA Investments',amt:'$3.4M',pct:21,color:'#10b981'},
  {label:'State/Federal Programs',amt:'$2.6M',pct:16,color:'#8b5cf6'},
  {label:'Corporate CSR / ESG',amt:'$2.15M',pct:14,color:'#0694a2'},
  {label:'Private / Philanthropic',amt:'$1.44M',pct:9,color:'#f59e0b'},
  {label:'Resident Contributions',amt:'$0.00M',pct:0,color:'#6b7280'},
]
const IU_DATA=[
  {label:'MACRO',color:'#3b82f6',pct:42},{label:'MID',color:'#10b981',pct:33},
  {label:'MICRO',color:'#8b5cf6',pct:20},{label:'USER',color:'#f59e0b',pct:5},
]
const PILLARS=[
  {name:'BE SAFE',sub:'Safety & Risk Mitigation',score:84,color:'#1a56db',
   spark:[78,80,79,82,81,83,82,84,83,84],link:'View Safety Dashboard',
   rows:[['Fall Risk Events Detected','46','↓18%'],['Emergency Escalations','21','↓12%'],['Response Time (Avg)','2m 14s','↓25%'],['Environment Hazards','8','↓11%']]},
  {name:'BE HEALTHY',sub:'Wellbeing & Health Insights',score:81,color:'#059669',
   spark:[74,76,75,78,77,79,78,80,80,81],link:'View Health Dashboard',
   rows:[['Air Quality (Avg)','Good',''],['Activity Level (Avg)','Moderate',''],['Sleep Quality (Avg)','Good',''],['Hydration Reminders Sent','1,245','↑22%']]},
  {name:'BE CONNECTED',sub:'Engagement & Connected Living',score:83,color:'#6d28d9',
   spark:[76,77,78,79,78,80,81,82,82,83],link:'View Connected Dashboard',
   rows:[['AI Companion Interactions','3,842','↑19%'],['Family Connections','2,105','↑16%'],['Community Engagement','67%','↑9%'],['Digital Inclusion Rate','92%','↑5%']]},
]

export default function PortfolioDashboard() {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(true)
  const collapseTimer = useRef(null)
  const [showModal, setShowModal] = useState(false)
  const w = useWindowWidth()
  const isMobile = w < 768
  const isTablet = w >= 768 && w < 1024
  return (
    <div onClick={e => {
      const hit = e.nativeEvent.composedPath().some(el => {
        if (!(el instanceof Element)) return false
        const tag = el.tagName?.toLowerCase()
        return tag === 'button' || tag === 'a' || el.style?.cursor === 'pointer'
      })
      if (hit) setShowModal(true)
    }} style={{
      height: isMobile ? 'auto' : '100vh',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      overflow: isMobile ? 'auto' : 'hidden',
      fontFamily: 'Inter,system-ui,sans-serif',
      fontSize: isMobile ? '12px' : '13px',
      color: C.text,
      background: C.bg,
    }}>

      {/* ─── SIDEBAR ─── */}
      <aside
        onMouseEnter={() => { if (collapseTimer.current) clearTimeout(collapseTimer.current) }}
        onMouseLeave={() => { collapseTimer.current = setTimeout(() => setCollapsed(true), 1000) }}
        style={{width:isMobile?0:collapsed?'54px':'190px',flexShrink:0,background:C.sidebar,display:isMobile?'none':'flex',flexDirection:'column',overflow:'hidden',transition:'width 0.25s ease'}}>

        {/* Logo */}
        <div style={{padding:'12px 10px',borderBottom:'1px solid rgba(255,255,255,0.07)',display:'flex',alignItems:'center',justifyContent:collapsed?'center':'flex-start',gap:'9px'}}>
          <img src="/images/betti-logo.png" alt="" style={{width:'32px',height:'32px',objectFit:'contain',flexShrink:0}}/>
          {!collapsed && (
            <div>
              <div style={{fontSize:'13px',fontWeight:800,color:'#fff'}}>Betti™</div>
              <div style={{fontSize:'7px',color:'#475569',letterSpacing:'0.08em',textTransform:'uppercase'}}>Portfolio Intelligence</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{flex:1,padding:'6px 0',overflowY:'auto',overflowX:'hidden'}}>
          {NAV.map((n,i)=>(
            <div key={i}
              onClick={() => { if (collapseTimer.current) clearTimeout(collapseTimer.current); setCollapsed(false) }}
              style={{
                padding: collapsed ? '10px 0' : '8px 13px',
                cursor:'pointer', fontSize:'11.5px',
                display:'flex', alignItems:'center',
                justifyContent: collapsed ? 'center' : 'flex-start',
                gap:'9px',
                background: n.active ? C.blue : 'transparent',
                color: n.active ? '#fff' : '#94a3b8',
                borderLeft: n.active ? '3px solid #60a5fa' : '3px solid transparent',
                whiteSpace:'nowrap', overflow:'hidden',
              }}>
              <NavIcon type={n.icon} active={n.active}/>
              {!collapsed && n.label}
            </div>
          ))}
        </nav>

        {/* Portfolio selector */}
        {!collapsed ? (
          <div style={{borderTop:'1px solid rgba(255,255,255,0.07)',padding:'8px 13px'}}>
            <div style={{fontSize:'8px',color:'#475569',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'4px'}}>Portfolio</div>
            <div style={{fontSize:'11px',color:'#e2e8f0',fontWeight:600,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>Providence Wave Group</span>
              <span style={{color:'#64748b',flexShrink:0,marginLeft:'4px'}}>▾</span>
            </div>
          </div>
        ) : (
          <div style={{borderTop:'1px solid rgba(255,255,255,0.07)',padding:'8px 0',display:'flex',justifyContent:'center'}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" stroke="#475569" strokeWidth="1.5"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="#475569" strokeWidth="1.5"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="#475569" strokeWidth="1.5"/><rect x="14" y="14" width="7" height="7" rx="1" stroke="#475569" strokeWidth="1.5"/></svg>
          </div>
        )}

        {/* Profile */}
        {!collapsed ? (
          <div style={{padding:'8px 13px',borderTop:'1px solid rgba(255,255,255,0.07)',display:'flex',alignItems:'center',gap:'8px'}}>
            <div style={{width:'30px',height:'30px',borderRadius:'50%',background:'linear-gradient(135deg,#1e3a8a,#7c3aed)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',fontWeight:700,color:'#60a5fa',flexShrink:0}}>JG</div>
            <div style={{overflow:'hidden'}}>
              <div style={{fontSize:'11px',fontWeight:700,color:'#e2e8f0',whiteSpace:'nowrap'}}>Joseph Garcia</div>
              <div style={{fontSize:'8.5px',color:'#475569'}}>Executive Access</div>
            </div>
          </div>
        ) : (
          <div style={{padding:'8px 0',borderTop:'1px solid rgba(255,255,255,0.07)',display:'flex',justifyContent:'center'}}>
            <div style={{width:'30px',height:'30px',borderRadius:'50%',background:'linear-gradient(135deg,#1e3a8a,#7c3aed)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',fontWeight:700,color:'#60a5fa'}}>JG</div>
          </div>
        )}

        {/* System status */}
        {!collapsed ? (
          <div style={{padding:'6px 13px 10px',borderTop:'1px solid rgba(255,255,255,0.07)'}}>
            <div style={{fontSize:'8.5px',color:'#475569',marginBottom:'3px'}}>System Status</div>
            <div style={{display:'flex',alignItems:'center',gap:'5px',fontSize:'9.5px',color:'#10b981'}}>
              <span style={{width:'6px',height:'6px',borderRadius:'50%',background:'#10b981',display:'inline-block'}}/>All Systems Operational
            </div>
          </div>
        ) : (
          <div style={{padding:'6px 0 10px',borderTop:'1px solid rgba(255,255,255,0.07)',display:'flex',justifyContent:'center'}}>
            <span style={{width:'7px',height:'7px',borderRadius:'50%',background:'#10b981',display:'inline-block'}}/>
          </div>
        )}
      </aside>

      {/* ─── MAIN ─── */}
      <div style={{flex:1,display:'flex',flexDirection:'column',overflow:isMobile?'auto':'hidden',minWidth:0}}>

        {/* Top bar */}
        <div style={{background:C.panel,borderBottom:`1px solid ${C.border}`,padding:isMobile?'8px 12px':'9px 16px',display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexShrink:0,gap:'8px',flexWrap:isMobile?'wrap':'nowrap'}}>
          <div style={{minWidth:0}}>
            <div style={{fontSize:isMobile?'13px':'17px',fontWeight:800,color:C.text,letterSpacing:'0.02em',whiteSpace:isMobile?'normal':'nowrap'}}>BETTI™ PORTFOLIO INTELLIGENCE DASHBOARD</div>
            {!isMobile && <div style={{fontSize:'9.5px',color:C.muted,marginTop:'2px'}}>Human-Centric Intelligence Infrastructure &nbsp;•&nbsp; Non-Diagnostic &nbsp;•&nbsp; Privacy-First &nbsp;•&nbsp; Adaptive Living &nbsp;•&nbsp; Positive Recommendations</div>}
          </div>
          {!isMobile && <div style={{display:'flex',alignItems:'center',gap:'7px',flexShrink:0,marginLeft:'16px',marginTop:'2px'}}>
            <div style={{border:`1px solid ${C.border}`,borderRadius:'6px',padding:'5px 9px',fontSize:'11px',color:C.text,cursor:'pointer',display:'flex',alignItems:'center',gap:'5px'}}>
              Providence Wave Group Portfolio <span style={{color:C.muted}}>▾</span>
            </div>
            <div style={{border:`1px solid ${C.border}`,borderRadius:'6px',padding:'5px 9px',fontSize:'11px',color:C.text,display:'flex',alignItems:'center',gap:'4px'}}>
              📅 Mar 1 – Mar 13, 2026
            </div>
            <button style={{background:C.blue,color:'#fff',border:'none',borderRadius:'6px',padding:'6px 11px',fontSize:'11px',fontWeight:600,cursor:'pointer'}}>↓ Export Report</button>
          </div>}
        </div>

        {/* Scrollable body */}
        <div style={{flex:1,overflow:'auto',padding:isMobile?'8px':isTablet?'8px 10px':'10px 14px',display:'flex',flexDirection:'column',gap:'10px'}}>

          {/* ── KPI STRIP ── */}
          <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',display:'flex',flexWrap:isMobile?'wrap':'nowrap',overflow:'hidden',flexShrink:0}}>

            {/* 1 · HSI */}
            <div style={{flex:1,padding:'12px 14px',borderRight:`1px solid ${C.border}`,display:'flex',flexDirection:'column',gap:'8px'}}>
              <div style={{fontSize:'9px',fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.06em'}}>Housing Stability Index™ (HSI)</div>
              <div style={{display:'flex',gap:'10px',alignItems:'center',flex:1}}>
                <CircleGauge value={82} max={100} sublabel="Stable" color={C.blue} size={78}/>
                <div style={{flex:1,display:'flex',flexDirection:'column',gap:'5px'}}>
                  {[['Safety',84],['Health',81],['Connected',83],['Efficiency',79]].map(([l,v])=>(
                    <div key={l} style={{display:'flex',alignItems:'center',gap:'6px'}}>
                      <span style={{fontSize:'9px',color:C.muted,width:'54px'}}>{l}</span>
                      <div style={{flex:1,height:'3px',background:C.border,borderRadius:'2px'}}>
                        <div style={{width:`${v}%`,height:'100%',background:C.green,borderRadius:'2px'}}/>
                      </div>
                      <span style={{fontSize:'9px',fontWeight:700,color:C.text,width:'16px',textAlign:'right'}}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <VL label="View HSI Details"/>
            </div>

            {/* 2 · Social Impact */}
            <div style={{flex:1,padding:'12px 14px',borderRight:`1px solid ${C.border}`,display:'flex',flexDirection:'column',gap:'8px'}}>
              <div style={{fontSize:'9px',fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.06em'}}>Overall Social Impact Score™</div>
              <div style={{display:'flex',gap:'10px',alignItems:'center',flex:1}}>
                <CircleGauge value={781} max={1000} sublabel="Good" color={C.green} size={78}/>
                <div style={{fontSize:'9px',color:C.muted,lineHeight:1.55}}>FICO-like score based on social, environmental, and governance performance.</div>
              </div>
              <VL label="View Impact Score Details"/>
            </div>

            {/* 3 · IU Impact Units */}
            <div style={{flex:1,padding:'12px 14px',borderRight:`1px solid ${C.border}`,display:'flex',flexDirection:'column',gap:'8px'}}>
              <div style={{fontSize:'9px',fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.06em'}}>IU Impact Units™</div>
              <div style={{flex:1,display:'flex',alignItems:'center',gap:'10px'}}>
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none" style={{flexShrink:0}}>
                  <circle cx="15" cy="13" r="6.5" fill={C.blue+'25'} stroke={C.blue} strokeWidth="1.6"/>
                  <path d="M4 36c0-5 5-9 11-9s11 4 11 9" stroke={C.blue} strokeWidth="1.6" strokeLinecap="round" fill={C.blue+'18'}/>
                  <rect x="25" y="20" width="17" height="18" rx="2" fill={C.blue+'20'} stroke={C.blue} strokeWidth="1.4"/>
                  <line x1="29" y1="25" x2="38" y2="25" stroke={C.blue} strokeWidth="1.2" strokeLinecap="round"/>
                  <line x1="29" y1="29" x2="38" y2="29" stroke={C.blue} strokeWidth="1.2" strokeLinecap="round"/>
                  <line x1="29" y1="33" x2="35" y2="33" stroke={C.blue} strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
                <div>
                  <div style={{fontSize:'26px',fontWeight:800,color:C.blue,lineHeight:1}}>12,458 <span style={{fontSize:'15px'}}>IU</span></div>
                  <div style={{fontSize:'9px',color:C.muted,marginTop:'2px'}}>Total IU Generated (30-Day Period)</div>
                  <div style={{fontSize:'10px',color:C.green,fontWeight:700,marginTop:'5px'}}>+ 18.6% vs prior 30 days</div>
                </div>
              </div>
              <VL label="View IU Impact Details"/>
            </div>

            {/* 4 · Total Properties */}
            <div style={{flex:1,padding:'12px 14px',borderRight:`1px solid ${C.border}`,display:'flex',flexDirection:'column',gap:'6px'}}>
              <div style={{fontSize:'11px',fontWeight:900,color:'#111827',textTransform:'uppercase',letterSpacing:'0.06em',textAlign:'center'}}>Total Properties</div>
              <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'4px'}}>
                <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'4px'}}>
                  <svg width="62" height="56" viewBox="0 0 62 56" fill="none" style={{flexShrink:0}}>
                    <rect x="1" y="8" width="36" height="47" rx="2" fill="#2d2c8a"/>
                    <rect x="1" y="5" width="36" height="5" rx="1.5" fill="#1e1d6a"/>
                    {[0,1,2,3,4].map(row=>[0,1,2].map(col=>(
                      <rect key={`${row}-${col}`} x={7+col*10} y={15+row*8} width="6" height="5" rx="0.8" fill="#ffffff" opacity="0.9"/>
                    )))}
                    <rect x="39" y="19" width="22" height="36" rx="2" fill="#3d3cb0"/>
                    <rect x="39" y="16" width="22" height="5" rx="1.5" fill="#2d2c8a"/>
                    {[0,1,2].map(row=>[0,1].map(col=>(
                      <rect key={`s${row}-${col}`} x={43+col*9} y={26+row*9} width="5" height="5" rx="0.8" fill="#ffffff" opacity="0.85"/>
                    )))}
                  </svg>
                  <div style={{fontSize:'48px',fontWeight:900,color:'#1a1a5e',lineHeight:1,letterSpacing:'-1px'}}>24</div>
                </div>
                <div style={{textAlign:'center'}}>
                  <div style={{fontSize:'18px',fontWeight:800,color:'#111827',letterSpacing:'-0.5px'}}>12,458</div>
                  <div style={{fontSize:'10px',fontWeight:400,color:C.muted,marginTop:'2px'}}>Total Homes / Units</div>
                </div>
              </div>
              <VL label="View Property Map"/>
            </div>

            {/* 5 · Residents Impacted */}
            <div style={{flex:1,padding:'12px 14px',borderRight:`1px solid ${C.border}`,display:'flex',flexDirection:'column',gap:'8px'}}>
              <div style={{fontSize:'9px',fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.06em'}}>Residents Impacted</div>
              <div style={{flex:1,display:'flex',alignItems:'center',gap:'10px'}}>
                <svg width="48" height="40" viewBox="0 0 48 40" fill="none" style={{flexShrink:0}}>
                  <circle cx="15" cy="13" r="7" fill={C.blue+'22'} stroke={C.blue} strokeWidth="1.6"/>
                  <circle cx="33" cy="13" r="7" fill={C.blue+'22'} stroke={C.blue} strokeWidth="1.6"/>
                  <path d="M2 38c0-6 6-11 13-11s13 5 13 11" fill={C.blue+'18'} stroke={C.blue} strokeWidth="1.6" strokeLinecap="round"/>
                  <path d="M30 27c5 0 12 4 12 11" fill={C.blue+'12'} stroke={C.blue} strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                <div>
                  <div style={{fontSize:'26px',fontWeight:800,color:C.text,lineHeight:1}}>18,642</div>
                  <div style={{fontSize:'9px',color:C.muted,marginTop:'5px',lineHeight:1.5}}>Across all communities and property types</div>
                </div>
              </div>
              <VL label="View Resident Insights"/>
            </div>

            {/* 6 · Impact Certified */}
            <div style={{flex:1,padding:'12px 14px',display:'flex',flexDirection:'column',gap:'6px'}}>
              <div style={{fontSize:'10px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.05em',textAlign:'center'}}>IMPACT CERTIFIED™</div>
              <div style={{flex:1,display:'flex',gap:'14px',alignItems:'center'}}>
                {/* Badge */}
                <svg width="78" height="96" viewBox="0 0 78 96" fill="none" style={{flexShrink:0}}>
                  <path d="M27 72 C22 78 15 84 8 93 C16 87 26 83 34 81 L39 78 L39 74 C35 74 31 73 27 72z" fill="#c8a227"/>
                  <path d="M51 72 C56 78 63 84 70 93 C62 87 52 83 44 81 L39 78 L39 74 C43 74 47 73 51 72z" fill="#c8a227"/>
                  <circle cx="39" cy="39" r="37" fill="none" stroke="#c8a227" strokeWidth="4.5" strokeDasharray="3.2 2.2" strokeLinecap="round"/>
                  <circle cx="39" cy="39" r="34" fill="#0d1e3a" stroke="#c8a227" strokeWidth="2.8"/>
                  <circle cx="39" cy="39" r="30.5" fill="none" stroke="#c8a227" strokeWidth="1" opacity="0.8"/>
                  <circle cx="39" cy="39" r="27.5" fill="none" stroke="#c8a227" strokeWidth="0.6" opacity="0.45"/>
                  <text x="39" y="36" textAnchor="middle" fill="#c8a227" fontSize="11" fontWeight="900" fontFamily="Georgia,serif" letterSpacing="1">IMPACT</text>
                  <line x1="22" y1="40" x2="56" y2="40" stroke="#c8a227" strokeWidth="0.7" opacity="0.6"/>
                  <text x="39" y="52" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700" fontFamily="sans-serif" letterSpacing="1">CERTIFIED</text>
                </svg>
                <div>
                  <div style={{fontSize:'17px',fontWeight:800,color:C.text,letterSpacing:'0.01em',marginBottom:'5px'}}>GOLD TIER</div>
                  <div style={{display:'flex',gap:'3px',marginBottom:'9px'}}>
                    {[1,2,3,4].map(i=><span key={i} style={{fontSize:'18px',color:i<=3?'#f0a500':'#d1d5db'}}>★</span>)}
                  </div>
                  <div style={{fontSize:'9px',color:C.muted,lineHeight:1.55}}>Certification based on validated housing stability and infrastructure impact metrics.</div>
                  <div style={{fontSize:'9px',color:C.muted,marginTop:'5px'}}>Valid Through: Mar 1, 2027</div>
                </div>
              </div>
              <VL label="View Certification Insights"/>
            </div>
          </div>

          {/* ── SECTION: left (Pillars + Funding) | right (IU + Impact Certified) ── */}
          <div style={{display:'grid',gridTemplateColumns:isMobile||isTablet?'1fr':'1fr 445px',gap:'10px',alignItems:'start'}}>

          {/* LEFT column */}
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>

          {/* 3 Pillars */}
          <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
            <div style={{padding:'12px 18px',borderBottom:`1px solid ${C.border}`}}>
              <div style={{fontSize:'12px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>The 3 Pillars of Human-Centric Intelligence</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)'}}>
              {PILLARS.map((p,pi)=>(
                <div key={p.name} style={{padding:'16px 18px',borderRight:pi<2?`1px solid ${C.border}`:'none'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'14px'}}>
                    <PillarIcon name={p.name} color={p.color}/>
                    <div>
                      <div style={{fontSize:'13px',fontWeight:800,color:p.color,letterSpacing:'0.02em'}}>{p.name}</div>
                      <div style={{fontSize:'10px',color:C.muted,marginTop:'1px'}}>{p.sub}</div>
                    </div>
                  </div>
                  <div style={{display:'flex',alignItems:'center',marginBottom:'14px',gap:'8px'}}>
                    <div style={{flex:1,minWidth:0}}>
                      <Spark data={p.spark} color={p.color} w={200} h={44} dots/>
                    </div>
                    <div style={{flexShrink:0,textAlign:'right'}}>
                      <span style={{fontSize:'40px',fontWeight:900,color:p.color,lineHeight:1}}>{p.score}</span>
                      <span style={{fontSize:'14px',color:C.muted,fontWeight:400}}> /100</span>
                    </div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:'7px',marginBottom:'14px'}}>
                    {p.rows.map(([l,v,d])=>(
                      <div key={l} style={{display:'flex',alignItems:'center',gap:'8px'}}>
                        <span style={{width:'15px',height:'15px',borderRadius:'50%',border:`1.5px solid ${C.border2}`,display:'inline-flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                          <span style={{width:'4px',height:'4px',borderRadius:'50%',background:C.light,display:'inline-block'}}/>
                        </span>
                        <span style={{fontSize:'10.5px',color:C.muted,flex:1}}>{l}</span>
                        <span style={{fontSize:'10.5px',fontWeight:600,color:C.text}}>{v}</span>
                        {d&&<span style={{fontSize:'10px',color:C.green,fontWeight:700,minWidth:'30px',textAlign:'right'}}>{d}</span>}
                      </div>
                    ))}
                  </div>
                  <VL label={p.link}/>
                </div>
              ))}
            </div>
          </div>

          {/* ── ROW 2b · FUNDING (3 equal columns) ── */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'10px',alignItems:'stretch'}}>

            {/* Funding Overview */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Funding &amp; Capital Stacking Overview</div>
              </div>
              <div style={{padding:'12px 14px',display:'flex',gap:'12px',alignItems:'center'}}>
                <DonutChart data={FUND} size={118} centerLabel="$15.84M" centerSub="Total Portfolio Investment"/>
                <div style={{flex:1,display:'flex',flexDirection:'column',gap:'10px'}}>
                  {FUND.map(f=>(
                    <div key={f.label} style={{display:'flex',alignItems:'center',gap:'6px'}}>
                      <span style={{width:'9px',height:'9px',borderRadius:'50%',background:f.color,flexShrink:0,display:'inline-block'}}/>
                      <span style={{fontSize:'9.5px',color:C.text,flex:1}}>{f.label}</span>
                      <span style={{fontSize:'9.5px',color:C.muted}}>{f.amt}</span>
                      <span style={{fontSize:'9.5px',fontWeight:700,color:f.color,width:'24px',textAlign:'right'}}>{f.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{padding:'0 14px 10px',fontSize:'9px',color:C.muted,fontStyle:'italic'}}>Multiple capital sources responsibly stacked to maximize impact.</div>
            </div>

            {/* Where Funds Are Used */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Where Funds Are Used Responsibly</div>
              </div>
              <div style={{padding:'10px 14px',display:'flex',flexDirection:'column',gap:'8px'}}>
                {[['Betti Home Intelligence Infrastructure','$6.42M',41,'#3b82f6'],['Installation & Labor','$3.11M',20,'#10b981'],['Subscription & Service (1st Year)','$2.47M',16,'#8b5cf6'],['Resident Support & Education','$1.18M',8,'#f59e0b'],['Monitoring, Governance & Admin','$1.03M',7,'#0694a2'],['Contingency & Reserve','$0.63M',4,'#ef4444']].map(([cat,amt,pct,col])=>(
                  <div key={cat}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'4px'}}>
                      <span style={{fontSize:'10px',color:C.text,flex:1,marginRight:'8px'}}>{cat}</span>
                      <span style={{fontSize:'10px',color:C.muted,marginRight:'8px',flexShrink:0}}>{amt}</span>
                      <span style={{fontSize:'10px',fontWeight:700,color:C.text,flexShrink:0,width:'24px',textAlign:'right'}}>{pct}%</span>
                    </div>
                    <div style={{height:'6px',background:col,borderRadius:'4px',width:`${Math.min(pct*2.3,100)}%`}}/>
                  </div>
                ))}
              </div>
            </div>

            {/* Accountability */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Funding Accountability</div>
              </div>
              <div style={{padding:'14px 16px',display:'flex',flexDirection:'column',gap:'12px'}}>
                {['100% of funds allocated to certified impact activities','On-chain tracking of fund flow & verification','Independent third-party audits','ESG / CRA compliant reporting','Impact performance tied to IU outcomes'].map(t=>(
                  <div key={t} style={{display:'flex',gap:'10px',alignItems:'flex-start'}}>
                    <div style={{width:'20px',height:'20px',borderRadius:'50%',background:C.green+'18',border:`1.5px solid ${C.green}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:'1px'}}>
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><polyline points="2,5.5 4,7.5 8,3" stroke={C.green} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                    <span style={{fontSize:'10.5px',color:C.text,lineHeight:1.4}}>{t}</span>
                  </div>
                ))}
              </div>
              <div style={{padding:'0 16px 14px'}}><VL label="View Full Financial Report"/></div>
            </div>
          </div>
          </div>{/* end left col */}

          {/* RIGHT column */}
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>

            {/* IU Explained */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'10px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.05em'}}>IU Impact Units™ Explained <span style={{fontWeight:400,color:C.muted}}>(Macro to Micro)</span></div>
              </div>
              <div style={{padding:'10px 14px'}}>
                <div style={{fontSize:'8.5px',color:C.muted,lineHeight:1.55,marginBottom:'10px'}}>
                  IU Impact Units™ quantify positive outcomes generated across the portfolio.<br/>
                  <strong style={{color:C.text}}>1 IU = 1 unit of verified positive impact delivered.</strong>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',alignItems:'start'}}>
                  {/* Left: level breakdown */}
                  <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                    {[
                      {lv:'MACRO',desc:'Community / City Impact',iu:'5,241',pct:'42% of Total IU',color:'#3b82f6',
                        icon:<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="5" width="10" height="12" rx="1" fill="#3b82f6" opacity="0.2"/><rect x="1" y="5" width="10" height="12" rx="1" stroke="#3b82f6" strokeWidth="1.3"/><rect x="7" y="9" width="10" height="8" rx="1" fill="#3b82f6" opacity="0.15" stroke="#3b82f6" strokeWidth="1.1"/><rect x="3" y="8" width="2" height="2" rx="0.3" fill="#3b82f6"/><rect x="7" y="8" width="2" height="2" rx="0.3" fill="#3b82f6"/><rect x="3" y="12" width="2" height="2" rx="0.3" fill="#3b82f6"/></svg>},
                      {lv:'MID',desc:'Property / Building Impact',iu:'4,128',pct:'33% of Total IU',color:'#10b981',
                        icon:<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="4" width="14" height="13" rx="1" fill="#10b981" opacity="0.2" stroke="#10b981" strokeWidth="1.3"/><rect x="4" y="7" width="3" height="3" rx="0.3" fill="#10b981"/><rect x="8" y="7" width="3" height="3" rx="0.3" fill="#10b981"/><rect x="12" y="7" width="3" height="3" rx="0.3" fill="#10b981"/><rect x="6" y="12" width="6" height="5" rx="0.5" fill="#10b981" opacity="0.6"/></svg>},
                      {lv:'MICRO',desc:'Unit / Household Impact',iu:'2,457',pct:'20% of Total IU',color:'#8b5cf6',
                        icon:<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2L16 7V17H2V7L9 2z" fill="#8b5cf6" opacity="0.2" stroke="#8b5cf6" strokeWidth="1.3" strokeLinejoin="round"/><rect x="6" y="12" width="6" height="5" rx="0.5" fill="#8b5cf6" opacity="0.5"/></svg>},
                      {lv:'USER',desc:'Individual Impact',iu:'632',pct:'5% of Total IU',color:'#f59e0b',
                        icon:<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="6" r="3.5" fill="#f59e0b" opacity="0.25" stroke="#f59e0b" strokeWidth="1.3"/><path d="M3 16c0-3.5 2.5-6 6-6s6 2.5 6 6" stroke="#f59e0b" strokeWidth="1.3" strokeLinecap="round" fill="none"/></svg>},
                    ].map((m,mi)=>(
                      <div key={m.lv}>
                        <div style={{display:'flex',gap:'7px',alignItems:'flex-start'}}>
                          <span style={{flexShrink:0,marginTop:'1px'}}>{m.icon}</span>
                          <div>
                            <div style={{fontSize:'9px',fontWeight:800,color:m.color,textTransform:'uppercase',letterSpacing:'0.05em'}}>{m.lv}</div>
                            <div style={{fontSize:'8px',color:C.muted}}>{m.desc}</div>
                            <div style={{fontSize:'8.5px',color:C.text}}>IU Generated: <strong>{m.iu}</strong></div>
                            <div style={{fontSize:'8px',color:C.muted}}>{m.pct}</div>
                          </div>
                        </div>
                        {mi<3&&<div style={{marginLeft:'9px',marginTop:'3px',fontSize:'12px',color:C.border2,lineHeight:1}}>↓</div>}
                      </div>
                    ))}
                  </div>
                  {/* Right: donut chart */}
                  <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
                    <div style={{fontSize:'8.5px',fontWeight:800,color:C.muted,textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:'6px'}}>IU Distribution</div>
                    <DonutChart data={IU_DATA} size={118} centerLabel="12,458" centerSub="Total IU"/>
                  </div>
                </div>
                <div style={{marginTop:'8px',fontSize:'7.5px',color:C.muted,fontStyle:'italic',lineHeight:1.4}}>IU Impact Units™ are stakeholder metrics only. Users see simplified insights that empower them.</div>
              </div>
            </div>

            {/* Impact Certified Benefits */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'10px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.05em'}}>Impact Certified™ Benefits</div>
              </div>
              <div style={{padding:'10px 14px',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'6px'}}>
                {[
                  {t:'Preferential Funding Access',d:'Access to grants, low-interest loans, and public funds.',
                    icon:<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" fill={C.blue+'18'} stroke={C.blue} strokeWidth="1.3"/><path d="M10 5v10M7 8h4.5a1.5 1.5 0 010 3H7m0 0h5a1.5 1.5 0 010 3H7" stroke={C.blue} strokeWidth="1.3" strokeLinecap="round"/></svg>},
                  {t:'CRA & ESG Credits',d:'Qualifies for bank CRA credits and corporate ESG reporting.',
                    icon:<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" fill={C.green+'18'} stroke={C.green} strokeWidth="1.3"/><polyline points="6,10 9,13 14,7" stroke={C.green} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>},
                  {t:'Procurement Advantage',d:'Preferred status for municipal & institutional procurement.',
                    icon:<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" fill={C.purple+'18'} stroke={C.purple} strokeWidth="1.3"/><path d="M7 14l3-8 3 8M8.5 11h3" stroke={C.purple} strokeWidth="1.3" strokeLinecap="round"/></svg>},
                  {t:'Social Impact Verification',d:'Third-party validation of measurable community impact.',
                    icon:<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" fill={C.teal+'18'} stroke={C.teal} strokeWidth="1.3"/><path d="M10 6v4l2.5 2.5" stroke={C.teal} strokeWidth="1.3" strokeLinecap="round"/></svg>},
                ].map(b=>(
                  <div key={b.t} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'5px',padding:'6px 4px',textAlign:'center'}}>
                    {b.icon}
                    <div style={{fontSize:'7.5px',fontWeight:800,color:C.blue,textTransform:'uppercase',letterSpacing:'0.03em',lineHeight:1.3}}>{b.t}</div>
                    <div style={{fontSize:'7.5px',color:C.muted,lineHeight:1.4}}>{b.d}</div>
                  </div>
                ))}
              </div>
              <div style={{padding:'4px 14px 3px',fontSize:'8px',color:C.muted,fontStyle:'italic',textAlign:'center'}}>Higher tier certification unlocks greater funding, trust and opportunity.</div>
              <div style={{padding:'3px 14px 10px',textAlign:'center'}}><VL label="View Impact Criteria & Requirements"/></div>
            </div>

          </div>{/* end right col */}
          </div>{/* end 2-col section */}

          {/* ── ROW 3 ── */}
          <div style={{display:'grid',gridTemplateColumns:isMobile?'1fr':isTablet?'repeat(2,1fr)':'repeat(4,1fr)',gap:'10px',alignItems:'stretch'}}>

            {/* Property Performance by Type */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Property Performance by Type</div>
              </div>
              <div style={{padding:'10px 14px',display:'flex',flexDirection:'column',gap:'8px'}}>
                {[
                  {type:'Single Family Homes',  units:'6,125 Units', score:83, color:C.blue,
                    icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M3 9L10 3l7 6v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9z" fill={C.blue+'20'} stroke={C.blue} strokeWidth="1.4" strokeLinejoin="round"/><rect x="7" y="13" width="6" height="6" rx="0.5" stroke={C.blue} strokeWidth="1.2"/></svg>},
                  {type:'Apartments / Condos',  units:'5,542 Units', score:81, color:C.blue,
                    icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><rect x="2" y="3" width="16" height="16" rx="1" fill={C.blue+'18'} stroke={C.blue} strokeWidth="1.4"/><rect x="5" y="6" width="3" height="3" rx="0.4" fill={C.blue}/><rect x="9" y="6" width="3" height="3" rx="0.4" fill={C.blue}/><rect x="13" y="6" width="2" height="3" rx="0.4" fill={C.blue}/><rect x="5" y="11" width="3" height="3" rx="0.4" fill={C.blue}/><rect x="9" y="11" width="3" height="3" rx="0.4" fill={C.blue}/><rect x="8" y="15" width="4" height="4" rx="0.4" fill={C.blue} opacity="0.6"/></svg>},
                  {type:'City / Transitional Housing', units:'3,214 Units', score:78, color:'#10b981',
                    icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><rect x="1" y="6" width="10" height="13" rx="1" fill={'#10b981'+'18'} stroke="#10b981" strokeWidth="1.4"/><rect x="11" y="10" width="8" height="9" rx="1" fill={'#10b981'+'12'} stroke="#10b981" strokeWidth="1.3"/><rect x="3" y="9" width="2" height="2" rx="0.3" fill="#10b981"/><rect x="7" y="9" width="2" height="2" rx="0.3" fill="#10b981"/><rect x="3" y="13" width="2" height="2" rx="0.3" fill="#10b981"/><rect x="7" y="13" width="2" height="2" rx="0.3" fill="#10b981"/></svg>},
                  {type:'Senior Living Communities', units:'2,104 Units', score:84, color:C.orange,
                    icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M10 2l7 3V11c0 5-7 8-7 8S3 16 3 11V5L10 2z" fill={C.orange+'18'} stroke={C.orange} strokeWidth="1.4" strokeLinejoin="round"/><circle cx="10" cy="9" r="2.5" stroke={C.orange} strokeWidth="1.3" fill="none"/><path d="M7 14c0-1.5 1.5-2.5 3-2.5s3 1 3 2.5" stroke={C.orange} strokeWidth="1.2" strokeLinecap="round" fill="none"/></svg>},
                  {type:'Hotels / Short Stays',  units:'1,156 Units', score:80, color:C.teal,
                    icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><rect x="2" y="5" width="16" height="14" rx="1" fill={C.teal+'18'} stroke={C.teal} strokeWidth="1.4"/><rect x="2" y="2" width="16" height="4" rx="1" fill={C.teal+'25'} stroke={C.teal} strokeWidth="1.2"/><rect x="5" y="9" width="3" height="3" rx="0.4" fill={C.teal}/><rect x="9" y="9" width="3" height="3" rx="0.4" fill={C.teal}/><rect x="13" y="9" width="3" height="3" rx="0.4" fill={C.teal}/><rect x="8" y="14" width="4" height="5" rx="0.4" fill={C.teal} opacity="0.5"/></svg>},
                ].map(r=>(
                  <div key={r.type} style={{display:'flex',alignItems:'center',gap:'8px'}}>
                    <span style={{flexShrink:0}}>{r.icon}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                        <span style={{fontSize:'10.5px',fontWeight:600,color:C.text,flex:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.type}</span>
                        <span style={{fontSize:'9px',color:C.muted,flexShrink:0,whiteSpace:'nowrap'}}>{r.units}</span>
                      </div>
                      <div style={{marginTop:'4px',height:'5px',background:C.border,borderRadius:'3px'}}>
                        <div style={{width:`${r.score}%`,height:'100%',background:r.color,borderRadius:'3px'}}/>
                      </div>
                    </div>
                    <span style={{fontSize:'11px',fontWeight:700,color:r.color,width:'22px',textAlign:'right',flexShrink:0}}>{r.score}</span>
                  </div>
                ))}
              </div>
              <div style={{padding:'0 16px 12px'}}><VL label="View All Properties"/></div>
            </div>

            {/* Alerts & Priorities */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Alerts &amp; Priorities</div>
              </div>
              <div style={{padding:'10px 14px',display:'flex',flexDirection:'column',gap:'8px'}}>
                {[
                  {icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M10 2L18 17H2L10 2z" fill={C.red+'20'} stroke={C.red} strokeWidth="1.5" strokeLinejoin="round"/><line x1="10" y1="8" x2="10" y2="12" stroke={C.red} strokeWidth="1.5" strokeLinecap="round"/><circle cx="10" cy="14.5" r="0.8" fill={C.red}/></svg>,
                    title:'High Fall Risk Trend', loc:'Riverside Senior Living • 3rd Floor', sev:'HIGH', sc:C.red, time:'2m ago'},
                  {icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M14 10a4 4 0 00-8 0" stroke={C.orange} strokeWidth="1.4" strokeLinecap="round" fill="none"/><path d="M5 10H3M17 10h-2M6 6L5 5M15 5l-1 1" stroke={C.orange} strokeWidth="1.3" strokeLinecap="round"/><rect x="4" y="10" width="12" height="6" rx="2" fill={C.orange+'20'} stroke={C.orange} strokeWidth="1.3"/><line x1="8" y1="13" x2="8" y2="13.5" stroke={C.orange} strokeWidth="1.5" strokeLinecap="round"/><line x1="10" y1="12.5" x2="10" y2="13.5" stroke={C.orange} strokeWidth="1.5" strokeLinecap="round"/><line x1="12" y1="13" x2="12" y2="13.5" stroke={C.orange} strokeWidth="1.5" strokeLinecap="round"/></svg>,
                    title:'Air Quality Decline', loc:'Maplewood Apartments • Building B', sev:'MEDIUM', sc:C.orange, time:'7m ago'},
                  {icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M10 3C10 3 5 8 5 12a5 5 0 0010 0c0-4-5-9-5-9z" fill={C.blue+'20'} stroke={C.blue} strokeWidth="1.4" strokeLinejoin="round"/><path d="M8 13a2 2 0 004 0" stroke={C.blue} strokeWidth="1.2" strokeLinecap="round"/></svg>,
                    title:'Water Leak Detected', loc:'Oak Terrace Homes • Unit 12', sev:'HIGH', sc:C.red, time:'15m ago'},
                  {icon:<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M10 3a5 5 0 015 5v4l1.5 2H3.5L5 12V8a5 5 0 015-5z" fill={C.orange+'20'} stroke={C.orange} strokeWidth="1.4" strokeLinejoin="round"/><path d="M8.5 16.5a1.5 1.5 0 003 0" stroke={C.orange} strokeWidth="1.3" strokeLinecap="round"/></svg>,
                    title:'Unusual Inactivity Pattern', loc:'City Housing Block C • Unit 4', sev:'MEDIUM', sc:C.orange, time:'23m ago'},
                ].map(a=>(
                  <div key={a.title} style={{display:'flex',alignItems:'center',gap:'8px',padding:'8px 10px',background:C.dim,borderRadius:'8px',border:`1px solid ${C.border}`}}>
                    <span style={{flexShrink:0}}>{a.icon}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <span style={{fontSize:'10.5px',fontWeight:700,color:C.text}}>{a.title} </span>
                      <span style={{fontSize:'9px',color:C.muted}}>{a.loc}</span>
                    </div>
                    <span style={{fontSize:'9px',fontWeight:800,color:a.sc,background:a.sc+'15',border:`1px solid ${a.sc}40`,borderRadius:'4px',padding:'2px 7px',flexShrink:0}}>{a.sev}</span>
                    <span style={{fontSize:'9px',color:C.muted,flexShrink:0,minWidth:'32px',textAlign:'right'}}>{a.time}</span>
                  </div>
                ))}
              </div>
              <div style={{padding:'0 16px 12px'}}><VL label="View All Alerts"/></div>
            </div>

            {/* Overall Social Impact Score Breakdown */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px 4px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Overall Social Impact Score™ Breakdown</div>
                <div style={{fontSize:'9px',color:C.muted,marginTop:'2px'}}>(Stakeholder View Only)</div>
              </div>
              <div style={{padding:'12px 16px',display:'flex',gap:'14px',alignItems:'center'}}>
                <CircleGauge value={821} max={1000} sublabel="Excellent" color={C.green} size={90}/>
                <div style={{flex:1,display:'flex',flexDirection:'column',gap:'6px'}}>
                  {[
                    ['Housing Stability',    88, '#0694a2', <svg key="hs" width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="4" width="8" height="9" rx="0.8" fill="#0694a2" opacity="0.2" stroke="#0694a2" strokeWidth="1.1"/><rect x="9" y="7" width="4" height="6" rx="0.6" fill="#0694a2" opacity="0.15" stroke="#0694a2" strokeWidth="1"/></svg>],
                    ['Health Outcomes',      86, '#059669', <svg key="ho" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 12S2 8 2 5a3 3 0 016 0 3 3 0 016 0c0 3-5 7-5 7z" fill="#059669" opacity="0.2" stroke="#059669" strokeWidth="1.1"/></svg>],
                    ['Energy & Environment', 85, '#10b981', <svg key="ee" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M12 2C12 2 8 2 5 5c-1.5 1.5-2 4-2 6" stroke="#10b981" strokeWidth="1.2" strokeLinecap="round"/><path d="M2 12c1-1 2.5-2.5 5-3 2-1 4-0.5 5-0.5" stroke="#10b981" strokeWidth="1.2" strokeLinecap="round"/><path d="M2 12c1-1.5 2-3 4-3.5" stroke="#10b981" strokeWidth="1" strokeLinecap="round"/></svg>],
                    ['Social Equity',        83, '#6d28d9', <svg key="se" width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="5" cy="4.5" r="2" stroke="#6d28d9" strokeWidth="1.1" fill="#6d28d9" fillOpacity="0.15"/><circle cx="9.5" cy="4.5" r="2" stroke="#6d28d9" strokeWidth="1.1" fill="#6d28d9" fillOpacity="0.15"/><path d="M1 11c0-2 2-3.5 4-3.5s4 1.5 4 3.5" stroke="#6d28d9" strokeWidth="1.1" strokeLinecap="round"/><path d="M9.5 7c2 0 3.5 1.5 3.5 4" stroke="#6d28d9" strokeWidth="1" strokeLinecap="round"/></svg>],
                    ['Community Wellbeing',  82, '#d97706', <svg key="cw" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1l2 4h4l-3 3 1 4-4-2.5L3 12l1-4L1 5h4z" fill="#d97706" opacity="0.2" stroke="#d97706" strokeWidth="1.1" strokeLinejoin="round"/></svg>],
                    ['Governance & Transparency', 84, C.blue, <svg key="gt" width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="5" width="12" height="8" rx="1" fill={C.blue} fillOpacity="0.15" stroke={C.blue} strokeWidth="1.1"/><rect x="1" y="2" width="12" height="4" rx="0.8" fill={C.blue} fillOpacity="0.1" stroke={C.blue} strokeWidth="1"/></svg>],
                  ].map(([l,v,col,ico])=>(
                    <div key={l} style={{display:'flex',alignItems:'center',gap:'6px'}}>
                      <span style={{flexShrink:0}}>{ico}</span>
                      <span style={{fontSize:'9.5px',color:C.muted,flex:1}}>{l}</span>
                      <span style={{fontSize:'10px',fontWeight:700,color:C.text}}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{padding:'0 16px 12px'}}><VL label="View Full Impact Breakdown"/></div>
            </div>

            {/* Key Design Notes */}
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:'10px',overflow:'hidden'}}>
              <div style={{padding:'12px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:'11px',fontWeight:800,color:C.text,textTransform:'uppercase',letterSpacing:'0.06em'}}>Key Design Notes</div>
              </div>
              <div style={{padding:'12px 16px',display:'flex',flexDirection:'column',gap:'8px'}}>
                {['Embedded infrastructure model (Hub at service panel)','No cameras. Privacy-first sensing. Non-diagnostic.','IU Impact Units™ drive measurable outcomes.','Impact Certified™ validates responsible deployment.','Aligned with HSI, ESG/CSR/CRA, and social impact goals.'].map((n,i)=>(
                  <div key={i} style={{display:'flex',gap:'8px',alignItems:'flex-start'}}>
                    <div style={{width:'18px',height:'18px',borderRadius:'50%',background:C.green+'18',border:`1.5px solid ${C.green}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:'1px'}}>
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><polyline points="1.5,5 3.5,7 7.5,2.5" stroke={C.green} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                    <span style={{fontSize:'10px',color:C.text,lineHeight:1.45}}>{n}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>{/* end Row 3 grid */}


        </div>{/* end scrollable body */}

        {/* ── FOOTER ── */}
        <div style={{background:'#0c1929',padding:'8px 20px 6px',display:'flex',flexDirection:'column',alignItems:'center',gap:'6px',flexShrink:0}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'16px',width:'100%'}}>
          <div style={{display:'flex',gap:'20px',alignItems:'center'}}>
            {[
              {label:'Be Safe.', icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2l8 3V11c0 5.5-8 10-8 10S4 16.5 4 11V5L12 2z" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" fill="none" strokeLinejoin="round"/><polyline points="9,12 11,14 15,10" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>},
              {label:'Be Healthy.', icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 21C12 21 3 14 3 8.5A4.5 4.5 0 0112 5a4.5 4.5 0 019 3.5C21 14 12 21 12 21z" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" fill="none"/><polyline points="7,11 9,9 11,13 14,8 16,11" stroke="rgba(255,255,255,0.75)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>},
              {label:'Be Connected.', icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="7" r="3" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6"/><path d="M3 21c0-3.5 2.7-6 6-6s6 2.5 6 6" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" strokeLinecap="round" fill="none"/><circle cx="17" cy="7" r="2.5" stroke="rgba(255,255,255,0.75)" strokeWidth="1.4"/><path d="M17 13c2.5 0 5 2 5 8" stroke="rgba(255,255,255,0.75)" strokeWidth="1.4" strokeLinecap="round" fill="none"/></svg>},
            ].map(({label,icon})=>(
              <span key={label} style={{display:'flex',alignItems:'center',gap:'6px',fontSize:'11px',fontWeight:600,color:'rgba(255,255,255,0.75)'}}>
                {icon}{label}
              </span>
            ))}
          </div>
          <div style={{fontSize:'8.5px',color:'rgba(255,255,255,0.35)',textAlign:'center',flex:1}}>
            Prototype Interface Only. Embedded Betti Home Intelligence Model. Hub is located at the Service Panel / Infrastructure Layer (Not Shown).
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'14px',flexShrink:0}}>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:'11px',fontWeight:700,color:'#ffffff'}}>Confidential – Providence Wave Group</div>
              <div style={{fontSize:'9px',color:'rgba(255,255,255,0.45)',marginTop:'2px'}}>Version 1.0 &nbsp;•&nbsp; March 2026</div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:'7px',flexShrink:0}}>
              <img src="/images/betti-logo.png" alt="" style={{width:'30px',height:'30px',objectFit:'contain'}}/>
              <div>
                <div style={{fontSize:'13px',fontWeight:800,color:'#ffffff',letterSpacing:'0.01em',lineHeight:1}}>Betti™</div>
                <div style={{fontSize:'7px',color:'rgba(255,255,255,0.5)',letterSpacing:'0.12em',textTransform:'uppercase',marginTop:'1px'}}>Home Intelligence</div>
              </div>
            </div>
          </div>
          </div>{/* end inner row */}
          <div style={{fontSize:'9px',color:'rgba(255,255,255,0.7)',letterSpacing:'0.04em'}}>
            Property of Providence Wave Group™ – Confidential
          </div>
        </div>

      </div>{/* end main */}
      {showModal && <BlockedModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
