import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ProtectedRoute from './components/layout/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import IdeasPage from './pages/IdeasPage'
import IdeaDetailPage from './pages/IdeaDetailPage'
import { CreateIdeaPage, EditIdeaPage } from './pages/IdeaFormPages'
import GraphPage from './pages/GraphPage'
import RoadmapsPage from './pages/RoadmapsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a1a1a',
            color: '#F5F2EB',
            border: '1px solid rgba(245,242,235,0.1)',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#C8F135', secondary: '#0D0D0D' } },
          error:   { iconTheme: { primary: '#FF6B4A', secondary: '#0D0D0D' } },
        }}
      />
      <Routes>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/ideas"           element={<IdeasPage />} />
            <Route path="/ideas/new"       element={<CreateIdeaPage />} />
            <Route path="/ideas/:id"       element={<IdeaDetailPage />} />
            <Route path="/ideas/:id/edit"  element={<EditIdeaPage />} />
            <Route path="/graph"           element={<GraphPage />} />
            <Route path="/roadmaps"        element={<RoadmapsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/ideas" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
