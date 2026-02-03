import { Routes, Route, Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import { useAuth } from './auth/AuthContext'
import MainLayout from './layout/MainLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Controls from './pages/Controls'
import Evidence from './pages/Evidence'
import InternalAudit from './pages/InternalAudit'
import ExternalAudit from './pages/ExternalAudit'
import Policies from './pages/Policies'
import Users from './pages/Users'
import Risks from './pages/Risks'
import Vendors from './pages/Vendors'
import Frameworks from './pages/Frameworks'
import Tasks from './pages/Tasks'
import Reports from './pages/Reports'

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
    const { user, isAuthenticated, loading } = useAuth()

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', marginTop: 50 }}><Spin size="large" /></div>
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return <Navigate to="/403" replace />
    }

    return <>{children}</>
}

export default function App() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route path="/" element={
                <ProtectedRoute>
                    <MainLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="frameworks" element={<Frameworks />} />
                <Route path="controls" element={<Controls />} />
                <Route path="risks" element={<Risks />} />
                <Route path="evidence" element={<Evidence />} />
                <Route path="policies" element={<Policies />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="reports" element={<Reports />} />
                <Route path="users" element={
                    <ProtectedRoute allowedRoles={['ORG_ADMIN']}>
                        <Users />
                    </ProtectedRoute>
                } />
                <Route path="vendors" element={<Vendors />} />
                <Route path="internal-audit" element={
                    <ProtectedRoute allowedRoles={['INTERNAL_AUDITOR', 'ORG_ADMIN']}>
                        <InternalAudit />
                    </ProtectedRoute>
                } />
                <Route path="external-audit" element={
                    <ProtectedRoute allowedRoles={['EXTERNAL_AUDITOR', 'ORG_ADMIN']}>
                        <ExternalAudit />
                    </ProtectedRoute>
                } />
            </Route>

            {/* 403 Forbidden */}
            <Route path="/403" element={<div style={{ padding: 50, textAlign: 'center' }}><h1>403 - Access Denied</h1></div>} />
        </Routes>
    )
}
