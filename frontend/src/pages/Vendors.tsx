import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Modal, Form, Input, Select, Progress, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import api from '../services/api'

const { Title, Text } = Typography

export default function Vendors() {
    const [vendors, setVendors] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [form] = Form.useForm()

    const fetchData = () => {
        api.get('/vendors')
            .then(res => setVendors(res.data))
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchData() }, [])

    const handleCreate = async (values: any) => {
        try {
            await api.post('/vendors', values)
            message.success('Vendor added')
            setModalOpen(false)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Failed')
        }
    }

    const columns = [
        { title: 'Vendor Name', dataIndex: 'name', key: 'name', render: (t: string) => <strong>{t}</strong> },
        { title: 'Category', dataIndex: 'category', key: 'category', render: (t: string) => <Tag>{t}</Tag> },
        { title: 'Contact', dataIndex: 'contactEmail', key: 'contactEmail' },
        {
            title: 'Risk Score',
            dataIndex: 'riskScore',
            key: 'riskScore',
            render: (score: number) => (
                <Progress
                    percent={score}
                    steps={5}
                    strokeColor={score > 70 ? 'red' : score > 30 ? 'orange' : 'green'}
                    showInfo={false}
                />
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (s: string) => <Tag color={s === 'ACTIVE' ? 'geekblue' : 'default'}>{s}</Tag>
        },
    ]

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <Title level={3} style={{ marginBottom: 4 }}>Vendor Risk</Title>
                    <Text type="secondary">Manage third-party vendors and their risk assessments.</Text>
                </div>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                    Add Vendor
                </Button>
            </div>

            <Card>
                <Table
                    columns={columns}
                    dataSource={vendors}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            <Modal
                title="Add Vendor"
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="name" label="Vendor Name" rules={[{ required: true }]}>
                        <Input placeholder="e.g. AWS, Slack, Auditor Co." />
                    </Form.Item>
                    <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                        <Select>
                            <Select.Option value="SaaS">SaaS</Select.Option>
                            <Select.Option value="Infrastructure">Infrastructure</Select.Option>
                            <Select.Option value="Service">Professional Service</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="contactName" label="Contact Name">
                        <Input />
                    </Form.Item>
                    <Form.Item name="contactEmail" label="Contact Email">
                        <Input />
                    </Form.Item>
                    <Form.Item name="riskScore" label="Initial Risk Score (0-100)">
                        <Input type="number" min={0} max={100} />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Register Vendor</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
