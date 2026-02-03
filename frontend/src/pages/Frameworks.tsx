import { useEffect, useState } from 'react'
import { Card, Table, Tag, Button, Typography, Space } from 'antd'
import { RightOutlined, LockOutlined, PlayCircleOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const { Title, Text } = Typography

export default function Frameworks() {
    const [frameworks, setFrameworks] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        api.get('/frameworks')
            .then(res => setFrameworks(res.data))
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    const columns = [
        {
            title: 'Framework',
            dataIndex: 'name',
            key: 'name',
            render: (t: string, r: any) => (
                <Space direction="vertical" size={0}>
                    <Text strong>{t}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>{r.description}</Text>
                </Space>
            )
        },
        {
            title: 'Version',
            dataIndex: 'version',
            key: 'version',
            render: (t: string) => <Tag>{t}</Tag>
        },
        {
            title: 'Status',
            key: 'status',
            render: () => <Tag color="processing">In Progress</Tag> // Mock status for now
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, r: any) => (
                <Space>
                    <Button
                        type="primary"
                        ghost
                        size="small"
                        icon={<RightOutlined />}
                        onClick={() => navigate('/controls')}
                    >
                        View Controls
                    </Button>
                    <Button size="small" icon={<PlayCircleOutlined />}>Assess</Button>
                </Space>
            )
        }
    ]

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <Title level={3} style={{ marginBottom: 4 }}>Frameworks</Title>
                    <Text type="secondary">Manage compliance standards and certifications.</Text>
                </div>
                <Button icon={<LockOutlined />}>Lock Frameworks</Button>
            </div>

            <Card>
                <Table
                    columns={columns}
                    dataSource={frameworks}
                    rowKey="id"
                    loading={loading}
                />
            </Card>
        </div>
    )
}
