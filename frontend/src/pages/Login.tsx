import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Form, Input, Button, Card, Typography, App } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useAuth } from '../auth/AuthContext'

const { Title, Text } = Typography

export default function Login() {
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()
    const { message } = App.useApp()

    const onFinish = async (values: { email: string; password: string }) => {
        setLoading(true)
        try {
            await login(values.email, values.password)
            message.success('Login successful!')
            navigate('/dashboard')
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card
                style={{
                    width: 400,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    borderRadius: 16,
                    borderTop: '4px solid #FF9933',
                    borderBottom: '4px solid #138808',
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <Title level={2} style={{ marginBottom: 8 }}>
                        <span style={{ color: '#FF9933' }}>GRC</span>{' '}
                        <span style={{ color: '#138808' }}>Platform</span>
                    </Title>
                    <Text type="secondary">Governance • Risk • Compliance</Text>
                </div>

                <Form name="login" onFinish={onFinish} layout="vertical" size="large">
                    <Form.Item
                        name="email"
                        rules={[{ required: true, type: 'email', message: 'Enter valid email' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="Email" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: 'Enter password' }]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="Password" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            Sign In
                        </Button>
                    </Form.Item>
                </Form>

                <div style={{ textAlign: 'center' }}>
                    <Text>Don't have an account? </Text>
                    <Link to="/register" style={{ color: '#138808', fontWeight: 600 }}>Register</Link>
                </div>
            </Card>
        </div>
    )
}
