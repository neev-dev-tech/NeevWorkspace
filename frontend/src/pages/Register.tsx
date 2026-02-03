import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Form, Input, Button, Card, Typography, App } from 'antd'
import { UserOutlined, LockOutlined, BankOutlined, MailOutlined } from '@ant-design/icons'
import { useAuth } from '../auth/AuthContext'

const { Title, Text } = Typography

export default function Register() {
    const [loading, setLoading] = useState(false)
    const { register } = useAuth()
    const navigate = useNavigate()
    const { message } = App.useApp()

    const onFinish = async (values: any) => {
        setLoading(true)
        try {
            await register(values)
            message.success('Registration successful!')
            navigate('/dashboard')
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Registration failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Card
                style={{
                    width: 420,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    borderRadius: 16,
                    borderTop: '4px solid #138808',
                    borderBottom: '4px solid #FF9933',
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <Title level={2} style={{ marginBottom: 8 }}>
                        <span style={{ color: '#138808' }}>Get</span>{' '}
                        <span style={{ color: '#FF9933' }}>Started</span>
                    </Title>
                    <Text type="secondary">Create your GRC account</Text>
                </div>

                <Form name="register" onFinish={onFinish} layout="vertical" size="large">
                    <Form.Item
                        name="fullName"
                        rules={[{ required: true, message: 'Enter your name' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="Full Name" />
                    </Form.Item>

                    <Form.Item
                        name="organizationName"
                        rules={[{ required: true, message: 'Enter organization name' }]}
                    >
                        <Input prefix={<BankOutlined />} placeholder="Organization Name" />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        rules={[{ required: true, type: 'email', message: 'Enter valid email' }]}
                    >
                        <Input prefix={<MailOutlined />} placeholder="Email" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, min: 6, message: 'Minimum 6 characters' }]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="Password" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            Create Account
                        </Button>
                    </Form.Item>
                </Form>

                <div style={{ textAlign: 'center' }}>
                    <Text>Already have an account? </Text>
                    <Link to="/login" style={{ color: '#FF9933', fontWeight: 600 }}>Sign In</Link>
                </div>
            </Card>
        </div>
    )
}
