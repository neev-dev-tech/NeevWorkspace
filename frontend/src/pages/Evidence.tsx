import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Upload, Modal, Form, Input, Select, message } from 'antd'
import { UploadOutlined, PlusOutlined } from '@ant-design/icons'
import api from '../services/api'
import { useAuth } from '../auth/AuthContext'

const { Title } = Typography

const statusColors: Record<string, string> = {
    SUBMITTED: 'orange',
    INTERNAL_APPROVED: 'blue',
    INTERNAL_REJECTED: 'red',
    EXTERNAL_ACCEPTED: 'green',
    NON_COMPLIANT: 'red',
}

export default function Evidence() {
    const { user } = useAuth()
    const [evidence, setEvidence] = useState([])
    const [controls, setControls] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [form] = Form.useForm()

    const fetchData = () => {
        Promise.all([
            api.get('/evidence'),
            api.get('/controls'),
        ]).then(([evRes, ctrlRes]) => {
            setEvidence(evRes.data)
            setControls(ctrlRes.data)
        }).finally(() => setLoading(false))
    }

    useEffect(() => { fetchData() }, [])

    const handleUpload = async (values: any) => {
        try {
            await api.post('/evidence', {
                ...values,
                fileUrl: 'https://storage.example.com/evidence/' + Date.now(),
                fileHash: 'sha256:' + Math.random().toString(36).substring(2),
            })
            message.success('Evidence uploaded!')
            setModalOpen(false)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Upload failed')
        }
    }

    const columns = [
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: 'Control',
            dataIndex: ['control', 'controlCode'],
            key: 'control',
            render: (text: string, record: any) => (
                <Tag color="blue">{text || record.controlId}</Tag>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={statusColors[status]}>{status.replace(/_/g, ' ')}</Tag>
            ),
        },
        {
            title: 'Uploaded By',
            dataIndex: ['uploadedBy', 'fullName'],
            key: 'uploadedBy',
        },
        {
            title: 'Date',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date: string) => new Date(date).toLocaleDateString(),
        },
    ]

    const canUpload = user?.role === 'CONTROL_OWNER' || user?.role === 'ORG_ADMIN'

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <Title level={3}>Evidence Vault</Title>
                {canUpload && (
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                        Upload Evidence
                    </Button>
                )}
            </div>

            <Card>
                <Table
                    columns={columns}
                    dataSource={evidence}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            <Modal
                title="Upload Evidence"
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleUpload}>
                    <Form.Item name="title" label="Evidence Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Access Control Policy v2.0" />
                    </Form.Item>
                    <Form.Item name="controlId" label="Control" rules={[{ required: true }]}>
                        <Select placeholder="Select control">
                            {controls.map((c: any) => (
                                <Select.Option key={c.id} value={c.id}>
                                    {c.controlCode} - {c.title}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item label="File">
                        <Upload maxCount={1}>
                            <Button icon={<UploadOutlined />}>Select File</Button>
                        </Upload>
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Submit Evidence</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
