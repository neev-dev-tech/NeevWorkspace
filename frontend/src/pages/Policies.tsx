import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Modal, Form, Input, Select, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import api from '../services/api'

const { Title } = Typography

export default function Policies() {
    const [policies, setPolicies] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [form] = Form.useForm()

    const fetchData = () => {
        api.get('/policies')
            .then(res => setPolicies(res.data))
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchData() }, [])

    const handleCreate = async (values: any) => {
        try {
            await api.post('/policies', {
                ...values,
                fileUrl: 'https://storage.example.com/policies/' + Date.now(),
                fileHash: 'sha256:' + Math.random().toString(36).substring(2),
            })
            message.success('Policy created!')
            setModalOpen(false)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Failed')
        }
    }

    const columns = [
        { title: 'Title', dataIndex: 'title', key: 'title' },
        { title: 'Version', dataIndex: 'version', key: 'version' },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => (
                <Tag color={type === 'AUDITOR_GUIDANCE' ? 'purple' : 'blue'}>
                    {type.replace(/_/g, ' ')}
                </Tag>
            ),
        },
        {
            title: 'Uploaded By',
            dataIndex: ['uploadedBy', 'fullName'],
            key: 'uploadedBy'
        },
        {
            title: 'Date',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (d: string) => new Date(d).toLocaleDateString(),
        },
    ]

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <Title level={3}>Policies & Guidance</Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                    Add Policy
                </Button>
            </div>

            <Card>
                <Table
                    columns={columns}
                    dataSource={policies}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            <Modal
                title="Add Policy"
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Information Security Policy" />
                    </Form.Item>
                    <Form.Item name="version" label="Version" rules={[{ required: true }]}>
                        <Input placeholder="e.g., 1.0" />
                    </Form.Item>
                    <Form.Item name="type" label="Type" rules={[{ required: true }]}>
                        <Select>
                            <Select.Option value="CLIENT">Client Policy</Select.Option>
                            <Select.Option value="AUDITOR_GUIDANCE">Auditor Guidance</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Save Policy</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
