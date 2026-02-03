import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Modal, Form, Input, Select, Row, Col, Progress, message, Tooltip } from 'antd'
import { PlusOutlined, WarningOutlined, InfoCircleOutlined } from '@ant-design/icons'
import api from '../services/api'

const { Title, Text } = Typography

const riskColors: any = {
    LOW: 'green',
    MEDIUM: 'orange',
    HIGH: 'volcano',
    CRITICAL: 'red',
}

const ImpactLikelihoodMatrix = ({ risks }: { risks: any[] }) => {
    // Simple 2x2 or 3x3 visualization logic could go here
    // For now, let's just show summary stats
    const counts = {
        CRITICAL: risks.filter(r => r.level === 'CRITICAL').length,
        HIGH: risks.filter(r => r.level === 'HIGH').length,
        MEDIUM: risks.filter(r => r.level === 'MEDIUM').length,
        LOW: risks.filter(r => r.level === 'LOW').length,
    }

    return (
        <Card title="Risk Overview (Heatmap Summary)" style={{ marginBottom: 24 }}>
            <Row gutter={16} style={{ textAlign: 'center' }}>
                <Col span={6}>
                    <div style={{ color: 'red', fontSize: 24, fontWeight: 'bold' }}>{counts.CRITICAL}</div>
                    <Text type="secondary">Critical Risks</Text>
                </Col>
                <Col span={6}>
                    <div style={{ color: 'volcano', fontSize: 24, fontWeight: 'bold' }}>{counts.HIGH}</div>
                    <Text type="secondary">High Risks</Text>
                </Col>
                <Col span={6}>
                    <div style={{ color: 'orange', fontSize: 24, fontWeight: 'bold' }}>{counts.MEDIUM}</div>
                    <Text type="secondary">Medium Risks</Text>
                </Col>
                <Col span={6}>
                    <div style={{ color: 'green', fontSize: 24, fontWeight: 'bold' }}>{counts.LOW}</div>
                    <Text type="secondary">Low Risks</Text>
                </Col>
            </Row>
            <div style={{ marginTop: 20 }}>
                <Progress percent={Math.round((counts.LOW / (risks.length || 1)) * 100)} success={{ percent: 0 }} strokeColor="green" showInfo={false} />
                <Progress percent={Math.round((counts.MEDIUM / (risks.length || 1)) * 100)} success={{ percent: 0 }} strokeColor="orange" showInfo={false} />
                <Progress percent={Math.round((counts.HIGH / (risks.length || 1)) * 100)} success={{ percent: 0 }} strokeColor="volcano" showInfo={false} />
                <Progress percent={Math.round((counts.CRITICAL / (risks.length || 1)) * 100)} success={{ percent: 0 }} strokeColor="red" showInfo={false} />
            </div>
        </Card>
    )
}

export default function Risks() {
    const [risks, setRisks] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [form] = Form.useForm()

    const fetchData = () => {
        api.get('/risks')
            .then(res => setRisks(res.data))
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchData() }, [])

    const handleCreate = async (values: any) => {
        try {
            await api.post('/risks', values)
            message.success('Risk added to register')
            setModalOpen(false)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error('Failed to add risk')
        }
    }

    const columns = [
        {
            title: 'Risk Title',
            dataIndex: 'title',
            key: 'title',
            render: (text: string, record: any) => (
                <span>
                    <div style={{ fontWeight: 500 }}>{text}</div>
                    <Text type="secondary" style={{ fontSize: 12 }}>{record.category}</Text>
                </span>
            )
        },
        {
            title: 'Impact',
            dataIndex: 'impact',
            key: 'impact',
            render: (v: number) => <Tag color="blue">{v}</Tag>
        },
        {
            title: 'Likelihood',
            dataIndex: 'likelihood',
            key: 'likelihood',
            render: (v: number) => <Tag color="cyan">{v}</Tag>
        },
        {
            title: 'Score',
            dataIndex: 'score',
            key: 'score',
            sorter: (a: any, b: any) => b.score - a.score,
            render: (score: number) => <strong>{score}</strong>
        },
        {
            title: 'Level',
            dataIndex: 'level',
            key: 'level',
            render: (level: string) => <Tag color={riskColors[level]}>{level}</Tag>
        },
        {
            title: 'Details',
            key: 'action',
            render: (_: any, record: any) => (
                <Tooltip title={record.description}>
                    <Button type="text" icon={<InfoCircleOutlined />} />
                </Tooltip>
            )
        }
    ]

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <Title level={3} style={{ marginBottom: 4 }}>Risk Register</Title>
                    <Text type="secondary">Identify, assess, and prioritize enterprise risks.</Text>
                </div>
                <Button type="primary" danger icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                    New Risk
                </Button>
            </div>

            <ImpactLikelihoodMatrix risks={risks} />

            <Card>
                <Table
                    columns={columns}
                    dataSource={risks}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                />
            </Card>

            <Modal
                title="Add New Risk"
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="title" label="Risk Scenario" rules={[{ required: true }]}>
                        <Input placeholder="e.g. Data Center Outage" />
                    </Form.Item>

                    <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                        <Select>
                            <Select.Option value="Strategic">Strategic</Select.Option>
                            <Select.Option value="Operational">Operational</Select.Option>
                            <Select.Option value="Cyber">Cyber Security</Select.Option>
                            <Select.Option value="Financial">Financial</Select.Option>
                            <Select.Option value="Legal">Legal/Compliance</Select.Option>
                        </Select>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="impact" label="Impact (1-5)" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value={1}>1 - Negligible</Select.Option>
                                    <Select.Option value={2}>2 - Minor</Select.Option>
                                    <Select.Option value={3}>3 - Moderate</Select.Option>
                                    <Select.Option value={4}>4 - Major</Select.Option>
                                    <Select.Option value={5}>5 - Catastrophic</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="likelihood" label="Likelihood (1-5)" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value={1}>1 - Rare</Select.Option>
                                    <Select.Option value={2}>2 - Unlikely</Select.Option>
                                    <Select.Option value={3}>3 - Possible</Select.Option>
                                    <Select.Option value={4}>4 - Likely</Select.Option>
                                    <Select.Option value={5}>5 - Almost Certain</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="description" label="Detailed Description">
                        <Input.TextArea rows={3} />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" danger block>
                            Add Risk to Register
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
