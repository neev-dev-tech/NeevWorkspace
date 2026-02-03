import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider, theme, App as AntdApp } from 'antd'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter>
            <ConfigProvider
                theme={{
                    algorithm: theme.defaultAlgorithm,
                    token: {
                        colorPrimary: '#FF9933', // Saffron
                        colorSuccess: '#138808', // Green
                        borderRadius: 8,
                    },
                }}
            >
                <AntdApp>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </AntdApp>
            </ConfigProvider>
        </BrowserRouter>
    </React.StrictMode>,
)
