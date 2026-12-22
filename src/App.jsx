import { useEffect } from 'react'
import { flushSync } from 'react-dom'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Crosshair from './components/Crosshair'
import Home from './pages/Home'
import ProjectsList from './pages/ProjectsList'
import ProjectDetail from './pages/ProjectDetail'
import About from './pages/About'
import Contact from './pages/Contact'
import { reduced } from './utils/motion'

// 사이트 안 링크(#/...)를 누르면 View Transitions API 로 화면을 부드럽게 바꿈.
//  지원하지 않는 브라우저 · '동작 줄이기' 설정 · 새 탭 열기(⌘/Ctrl 클릭)는 평소대로 이동.
function useViewTransitions() {
  const navigate = useNavigate()
  useEffect(() => {
    if (!document.startViewTransition || reduced) return
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href^="#/"]')
      if (!a || a.target) return
      const to = a.getAttribute('href').slice(1)
      e.preventDefault()
      document.startViewTransition(() => flushSync(() => navigate(to)))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate])
}

export default function App() {
  const { pathname } = useLocation()
  useViewTransitions()
  // 페이지가 바뀌면 맨 위에서 시작
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        Skip to content
      </a>
      <Header />
      {/* [페이지 추가] 새 페이지 = <Route> 한 줄 + Header.jsx 메뉴 (해시 라우터라 실제 주소는 /#/about 형태) */}
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<ProjectsList />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <Crosshair />
    </>
  )
}
