import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import api from '../services/api'

interface User {
    id: string
    email: string
    fullName: string
    role: string
    organizationId: string
}

interface AuthContextType {
    user: User | null
    isAuthenticated: boolean
    login: (email: string, password: string) => Promise<void>
    register: (data: { email: string; password: string; fullName: string; organizationName?: string }) => Promise<void>
    logout: () => void
    loading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Check for stored token on mount
        const token = localStorage.getItem('accessToken')
        const storedUser = localStorage.getItem('user')
        if (token && storedUser) {
            setUser(JSON.parse(storedUser))
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
        setLoading(false)
    }, [])

    // ... (login/register methods remain the same) ...

    const login = async (email: string, password: string) => {
        const res = await api.post('/auth/login', { email, password })
        const { accessToken, user } = res.data
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('user', JSON.stringify(user))
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`
        setUser(user)
    }

    const register = async (data: { email: string; password: string; fullName: string; organizationName?: string }) => {
        const res = await api.post('/auth/register', data)
        const { accessToken, user } = res.data
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('user', JSON.stringify(user))
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`
        setUser(user)
    }

    const logout = () => {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        delete api.defaults.headers.common['Authorization']
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}
