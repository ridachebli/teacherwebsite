import { MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { RequireUser } from './auth/RequireUser'
import { Layout } from './components/layout/Layout'
import { ContentProvider } from './content/ContentProvider'
import Home from './pages/Home'

// Other pages load on demand to keep the first visit fast
const About = lazy(() => import('./pages/About'))
const Subjects = lazy(() => import('./pages/Subjects'))
const Solved = lazy(() => import('./pages/Solved'))
const Pricing = lazy(() => import('./pages/Pricing'))
const Contact = lazy(() => import('./pages/Contact'))
const Auth = lazy(() => import('./pages/Auth'))
const Forgot = lazy(() => import('./pages/Password').then((m) => ({ default: m.Forgot })))
const Reset = lazy(() => import('./pages/Password').then((m) => ({ default: m.Reset })))
const Account = lazy(() => import('./pages/Account'))
const Admin = lazy(() => import('./pages/Admin'))
const NotFound = lazy(() => import('./pages/NotFound'))

const PageFallback = () => <div className="min-h-svh" aria-busy="true" />

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ContentProvider>
        <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<Suspense fallback={<PageFallback />}><About /></Suspense>} />
            <Route path="subjects" element={<Suspense fallback={<PageFallback />}><Subjects /></Suspense>} />
            <Route path="solved" element={<Suspense fallback={<PageFallback />}><Solved /></Suspense>} />
            <Route path="pricing" element={<Suspense fallback={<PageFallback />}><Pricing /></Suspense>} />
            <Route path="contact" element={<Suspense fallback={<PageFallback />}><Contact /></Suspense>} />
            <Route path="login" element={<Suspense fallback={<PageFallback />}><Auth key="login" mode="login" /></Suspense>} />
            <Route path="signup" element={<Suspense fallback={<PageFallback />}><Auth key="signup" mode="signup" /></Suspense>} />
            <Route path="forgot" element={<Suspense fallback={<PageFallback />}><Forgot /></Suspense>} />
            <Route path="reset" element={<Suspense fallback={<PageFallback />}><Reset /></Suspense>} />
            <Route path="account" element={<RequireUser><Suspense fallback={<PageFallback />}><Account /></Suspense></RequireUser>} />
            <Route path="admin" element={<RequireUser admin><Suspense fallback={<PageFallback />}><Admin /></Suspense></RequireUser>} />
            <Route path="*" element={<Suspense fallback={<PageFallback />}><NotFound /></Suspense>} />
          </Route>
        </Routes>
        </AuthProvider>
      </ContentProvider>
    </MotionConfig>
  )
}
