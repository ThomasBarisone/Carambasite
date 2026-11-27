import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from './components/PublicLayout'
import { Loading } from './components/ui'
import Home from './pages/public/Home'
import NotFound from './pages/public/NotFound'

const Prenotazioni = lazy(() => import('./pages/public/Prenotazioni'))
const Listini = lazy(() => import('./pages/public/Listini'))
const Bando = lazy(() => import('./pages/public/Bando'))
const Materiale = lazy(() => import('./pages/public/Materiale'))
const Ricercati = lazy(() => import('./pages/public/Ricercati'))
const Login = lazy(() => import('./pages/area/Login'))
const AreaRoutes = lazy(() => import('./pages/area/AreaRoutes'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 120)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<div className="min-h-screen pt-24"><Loading /></div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="prenotazioni" element={<Prenotazioni />} />
            <Route path="listini" element={<Listini />} />
            <Route path="bando" element={<Bando />} />
            <Route path="materiale-formativo" element={<Materiale />} />
            <Route path="ricercati" element={<Ricercati />} />
            <Route path="area-riservata/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="area-riservata/*" element={<AreaRoutes />} />
        </Routes>
      </Suspense>
    </>
  )
}
