"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SystemRole, User } from '@/types/domain';
import { logoutAction } from '@/actions/auth';

interface AuthContextType {
    user: User | null;
    setUser: (user: User | null) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to parse cookie
function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
        const cookieValue = parts.pop()?.split(';').shift();
        return cookieValue ? decodeURIComponent(cookieValue) : null;
    }
    return null;
}

// Helper to delete cookie
function deleteCookie(name: string) {
    if (typeof document !== 'undefined') {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Read user from cookie on mount
    useEffect(() => {
        try {
            const userCookie = getCookie('auth-user');
            if (userCookie) {
                const userData = JSON.parse(userCookie);
                // eslint-disable-next-line
                setUser({
                    ...userData,
                    role: userData.role as SystemRole,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });
            }
        } catch (error) {
            console.error('Error parsing user cookie:', error);
        }
        setIsLoading(false);
    }, []);

    const logout = async () => {
        // Call server action to delete cookies
        await logoutAction();
        // Also clear client-side cookies
        deleteCookie('auth-token');
        deleteCookie('auth-user');
        setUser(null);
        // Redirect to login
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, setUser, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
