import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, Avatar, Dropdown, Typography } from 'antd'
import {
    DashboardOutlined,
    ControlOutlined,
    FileProtectOutlined,
    AuditOutlined,
    TeamOutlined,
    SafetyOutlined,
    LogoutOutlined,
    UserOutlined,
    FileTextOutlined,
    ShopOutlined,
    SettingOutlined,
    CheckSquareOutlined,
    BarChartOutlined,
    SafetyCertificateOutlined,
} from '@ant-design/icons'
import { useAuth } from '../auth/AuthContext'

const { Sider, Header, Content } = Layout
const { Text } = Typography

export default function MainLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const menuItems = [
        { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },

        {
            key: 'compliance',
            icon: <ControlOutlined />,
            label: 'Compliance',
            children: [
                { key: '/frameworks', label: 'Frameworks' },
                { key: '/controls', label: 'Controls' },
            ]
        },

        {
            key: 'audit',
            icon: <AuditOutlined />,
            label: 'Audit',
            children: [
                { key: '/internal-audit', label: 'Internal Audits' },
                { key: '/external-audit', label: 'External Audits' },
            ]
        },

        {
            key: 'risk',
            icon: <SafetyOutlined />,
            label: 'Risk',
            children: [
                { key: '/risks', label: 'Risk Register' },
            ]
        },

        {
            key: 'policy',
            icon: <FileTextOutlined />,
            label: 'Policy',
            children: [
                { key: '/policies', label: 'Policy Library' },
            ]
        },

        { key: '/evidence', icon: <FileProtectOutlined />, label: 'Evidence' },

        { key: '/tasks', icon: <CheckSquareOutlined />, label: 'Tasks' },

        { key: '/reports', icon: <BarChartOutlined />, label: 'Reports' },

        ...(user?.role === 'ORG_ADMIN' ? [{
            key: 'admin',
            icon: <SettingOutlined />,
            label: 'Admin',
            children: [
                { key: '/users', label: 'Users & Roles' },
                { key: '/vendors', label: 'Vendor Settings' },
            ]
        }] : []),
    ]

    const userMenu = {
        items: [
            { key: 'profile', label: `${user?.fullName}`, disabled: true },
            { key: 'role', label: <Text type="secondary">{user?.role}</Text>, disabled: true },
            { type: 'divider' as const },
            { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
        ],
        onClick: ({ key }: { key: string }) => {
            if (key === 'logout') {
                logout()
                navigate('/login')
            }
        },
    }

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider
                theme="light"
                width={240}
                style={{
                    borderRight: '1px solid #f0f0f0',
                    background: 'linear-gradient(180deg, #fff 0%, #fafafa 100%)',
                }}
            >
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0' }}>
                    <Text strong style={{ fontSize: 20 }}>
                        <span style={{ color: '#FF9933' }}>GRC</span>{' '}
                        <span style={{ color: '#138808' }}>Platform</span>
                    </Text>
                </div>
                <Menu
                    mode="inline"
                    defaultSelectedKeys={['/dashboard']}
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => {
                        if (key === 'logout') {
                            logout()
                        } else {
                            navigate(key)
                        }
                    }}
                    style={{ height: 'calc(100% - 64px)', borderRight: 0 }}
                />
                <div style={{ padding: '12px', fontSize: '10px', color: '#999', textAlign: 'center', borderTop: '1px solid #f0f0f0' }}>
                    <SafetyCertificateOutlined style={{ fontSize: '14px', display: 'block', marginBottom: '4px' }} />
                    Framework content is summarized for operational guidance. Official standards remain the authoritative source.
                </div>
            </Sider>

            <Layout>
                <Header style={{
                    background: '#fff',
                    padding: '0 24px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    borderBottom: '1px solid #f0f0f0',
                }}>
                    <Dropdown menu={userMenu} placement="bottomRight">
                        <Button type="text" style={{ height: 'auto', padding: '4px 12px' }}>
                            <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
                            {user?.fullName}
                        </Button>
                    </Dropdown>
                </Header>

                <Content style={{ padding: 24, background: '#f5f5f5' }}>
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    )
}
