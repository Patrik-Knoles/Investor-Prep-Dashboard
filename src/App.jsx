import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import EICDashboard from './pages/EICDashboard'
import InstitutionalDashboard from './pages/InstitutionalDashboard'
import PortfolioDashboard from './pages/PortfolioDashboard'
import './index.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/eic" element={<EICDashboard />} />
        <Route path="/institutional" element={<InstitutionalDashboard />} />
        <Route path="/portfolio" element={<PortfolioDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}
