import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Typography, Progress, List, Tag, Button } from 'antd'
import {
    SafetyOutlined,
    FileProtectOutlined,
    AuditOutlined,
    CheckCircleOutlined,
    RightOutlined,
    WarningOutlined
} from '@ant-design/icons'
import api from '../services/api'
import { useAuth } from '../auth/AuthContext'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography

export default function Dashboard() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [metrics, setMetrics] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/dashboard/metrics')
            .then(res => setMetrics(res.data))
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div style={{ padding: 24 }}>Loading Dashboard...</div>

    return (
        <div>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <Title level={3} style={{ marginBottom: 4 }}>Hello, {user?.fullName}</Title>
                    <Text type="secondary">Here is your governance overview for today.</Text>
                </div>
                <Tag color="blue">{user?.role.replace('_', ' ')}</Tag>
            </div>

            <Row gutter={[24, 24]}>
                {/* Compliance Score */}
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable onClick={() => navigate('/frameworks')}>
                        <Statistic
                            title="Unadjusted Compliance"
                            value={metrics?.complianceScore || 0}
                            suffix="%"
                            valueStyle={{ color: (metrics?.complianceScore || 0) >= 70 ? '#138808' : '#faad14' }}
                            prefix={<CheckCircleOutlined />}
                        />
                        <Progress
                            percent={metrics?.complianceScore || 0}
                            showInfo={false}
                            strokeColor={(metrics?.complianceScore || 0) >= 70 ? '#138808' : '#faad14'}
                            style={{ margin: '12px 0 0 0' }}
                        />
                    </Card>
                </Col>

                {/* Risk Overview */}
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable onClick={() => navigate('/risks')}>
                        <Statistic
                            title="Critical Risks"
                            value={metrics?.criticalRisks || 0}
                            suffix={`/ ${metrics?.totalRisks || 0}`}
                            valueStyle={{ color: metrics?.criticalRisks > 0 ? '#ff4d4f' : '#3f8600' }}
                            prefix={<SafetyOutlined />}
                        />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            {metrics?.criticalRisks > 0 ? 'Immediate mitigation required' : 'Risk posture healthy'}
                        </Text>
                    </Card>
                </Col>

                {/* Tasks Worklist */}
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable onClick={() => navigate('/tasks')}>
                        <Statistic
                            title="My Pending Tasks"
                            value={metrics?.pendingTasks || 0}
                            prefix={<AuditOutlined />}
                        />
                        <Button type="link" size="small" style={{ paddingLeft: 0 }}>View Worklist <RightOutlined /></Button>
                    </Card>
                </Col>

                {/* Evidence Velocity (Mocked for now as not in metrics yet) */}
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Evidence Velocity"
                            value="On Track"
                            valueStyle={{ color: '#138808', fontSize: 20 }}
                            prefix={<FileProtectOutlined />}
                        />
                        <Text type="secondary">Last upload 2h ago</Text>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
                <Col xs={24} lg={16}>
                    <Card title="Required Actions">
                        {metrics?.pendingTasks > 0 ? (
                            <List
                                dataSource={[1]} // Mock list to show UI if tasks exist
                                renderItem={() => (
                                    <List.Item actions={[<Button type="primary" size="small" onClick={() => navigate('/tasks')}>Open</Button>]}>
                                        <List.Item.Meta
                                            avatar={<WarningOutlined style={{ color: '#faad14', fontSize: 20 }} />}
                                            title="Pending Tasks Action Required"
                                            description={`You have ${metrics.pendingTasks} tasks assigned to you.`}
                                        />
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>
                                <CheckCircleOutlined style={{ fontSize: 32, marginBottom: 8, color: '#52c41a' }} />
                                <p>You are all caught up!</p>
                            </div>
                        )}
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="System Status" extra={<Tag color="green">Operational</Tag>}>
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Text>API Gateway</Text>
                                <Tag color="success">Up</Tag>
                            </div>
                        </div>
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Text>Evidence Vault</Text>
                                <Tag color="success">Secure</Tag>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Text>Risk Engine</Text>
                                <Tag color="success">Active</Tag>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    )
}
