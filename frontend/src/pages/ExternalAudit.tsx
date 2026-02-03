import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Modal, Form, Input, Tabs, App, Select } from 'antd'
import { CheckCircleOutlined, CloseCircleOutlined, AuditOutlined } from '@ant-design/icons'
import api from '../services/api'
import { useAuth } from '../auth/AuthContext'

const { Title, Text } = Typography
const { TextArea } = Input

export default function ExternalAudit() {
    const { user } = useAuth()
    const { message } = App.useApp()
    const [evidence, setEvidence] = useState<any[]>([])
    const [users, setUsers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [reviewModal, setReviewModal] = useState<any>(null)
    const [requestModal, setRequestModal] = useState(false)
    const [form] = Form.useForm()
    const [requestForm] = Form.useForm()

    const fetchData = () => {
        setLoading(true)
        Promise.all([
            api.get('/evidence'),
            api.get('/organizations/users')
        ]).then(([evRes, usersRes]) => {
            // Filter evidence relevant to external audit
            const relevant = evRes.data.filter((e: any) =>
                ['INTERNAL_APPROVED', 'EXTERNAL_ACCEPTED', 'NON_COMPLIANT'].includes(e.status)
            )
            setEvidence(relevant)
            // Filter users for potential assignees (Admins/Owners)
            setUsers(usersRes.data.filter((u: any) => ['ORG_ADMIN', 'CONTROL_OWNER'].includes(u.role)))
        })
            .catch(err => console.error(err))
            .finally(() => setLoading(false))
    }

    const handleRequest = async (values: any) => {
        try {
            await api.post('/tasks', {
                title: values.title,
                description: values.description,
                priority: 'HIGH',
                type: 'EVIDENCE_REQUEST',
                assigneeId: values.assigneeId,
                organizationId: user?.organizationId
            })
            message.success('Request sent to client')
            setRequestModal(false)
            requestForm.resetFields()
        } catch (error) {
            message.error('Failed to send request')
        }
    }

    useEffect(() => { fetchData() }, [])

    const handleReview = async (values: any) => {
        try {
            await api.post(`/reviews/${reviewModal.id}`, {
                decision: values.decision,
                comments: values.comments,
            })
            message.success('Assessment recorded successfully')
            setReviewModal(null)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Review failed')
        }
    }

    const isAuditor = user?.role === 'EXTERNAL_AUDITOR'

    const columns = [
        {
            title: 'Control',
            dataIndex: ['control', 'controlCode'],
            key: 'control',
            render: (text: string) => <Tag color="blue">{text}</Tag>
        },
        { title: 'Evidence Title', dataIndex: 'title', key: 'title', width: 250 },
        {
            title: 'Uploaded By',
            dataIndex: ['uploadedBy', 'fullName'],
            key: 'uploadedBy'
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'default'
                if (status === 'INTERNAL_APPROVED') color = 'processing'
                if (status === 'EXTERNAL_ACCEPTED') color = 'success'
                if (status === 'NON_COMPLIANT') color = 'error'
                return <Tag color={color}>{status.replace('_', ' ')}</Tag>
            }
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: any) => {
                if (!isAuditor) return <Text type="secondary" italic>View Only</Text>

                if (record.status !== 'INTERNAL_APPROVED') return <Text type="secondary">Completed</Text>

                return (
                    <Button type="primary" size="small" icon={<AuditOutlined />} onClick={() => setReviewModal(record)}>
                        Assess
                    </Button>
                )
            },
        },
    ]

    const pending = evidence.filter(e => e.status === 'INTERNAL_APPROVED')
    const completed = evidence.filter(e => e.status !== 'INTERNAL_APPROVED')

    return (
        <div>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                    <Title level={3}>External Audit Workspace</Title>
                    <Text type="secondary">
                        {isAuditor ? "Conduct independent assessment of client controls." : "Monitor external audit progress."}
                    </Text>
                </div>
                {isAuditor ? (
                    <Button type="primary" onClick={() => setRequestModal(true)}>Request Evidence (PBC)</Button>
                ) : (
                    <Tag color="orange">Read Only View</Tag>
                )}
            </div>

            <Card>
                <Tabs items={[
                    {
                        key: '1',
                        label: `Pending Assessment (${pending.length})`,
                        children: <Table columns={columns} dataSource={pending} rowKey="id" loading={loading} />
                    },
                    {
                        key: '2',
                        label: `Completed (${completed.length})`,
                        children: <Table columns={columns} dataSource={completed} rowKey="id" loading={loading} />
                    }
                ]} />
            </Card>

            <Modal
                title={`Audit Assessment: ${reviewModal?.title}`}
                open={!!reviewModal}
                onCancel={() => setReviewModal(null)}
                footer={null}
                width={600}
            >
                {reviewModal && (
                    <Card size="small" style={{ background: '#f9f9f9', marginBottom: 16 }}>
                        <p><strong>Control:</strong> {reviewModal.control.controlCode}</p>
                        <p><strong>Files:</strong> <a href={reviewModal.fileUrl} target="_blank">{reviewModal.title}</a></p>
                    </Card>
                )}
                <Form form={form} layout="vertical" onFinish={handleReview}>
                    <Form.Item name="decision" label="Finding Type" rules={[{ required: true }]}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <Button
                                type="dashed"
                                style={{ borderColor: '#138808', color: '#138808', height: 'auto', padding: '12px' }}
                                onClick={() => { form.setFieldValue('decision', 'APPROVE'); form.submit() }}
                            >
                                <CheckCircleOutlined style={{ fontSize: 24, display: 'block', marginBottom: 4 }} />
                                <strong>Compliant</strong>
                                <div style={{ fontSize: 10 }}>Evidence satisfies control</div>
                            </Button>
                            <Button
                                type="dashed"
                                danger
                                style={{ height: 'auto', padding: '12px' }}
                                onClick={() => { form.setFieldValue('decision', 'REJECT'); form.submit() }}
                            >
                                <CloseCircleOutlined style={{ fontSize: 24, display: 'block', marginBottom: 4 }} />
                                <strong>Non-Conformity</strong>
                                <div style={{ fontSize: 10 }}>Major/Minor finding raised</div>
                            </Button>
                        </div>
                    </Form.Item>
                    <Form.Item
                        name="comments"
                        label="Auditor Comments / Findings"
                        rules={[{ required: true, message: 'Comments are mandatory for audit trail' }]}
                    >
                        <TextArea rows={4} placeholder="Describe the finding or reason for acceptance..." />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Request Evidence (PBC Item)"
                open={requestModal}
                onCancel={() => setRequestModal(false)}
                footer={null}
            >
                <Form form={requestForm} layout="vertical" onFinish={handleRequest}>
                    <Form.Item name="title" label="Request Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g. Provide 2024 Firewall Logs" />
                    </Form.Item>
                    <Form.Item name="description" label="Details/Instructions" rules={[{ required: true }]}>
                        <TextArea rows={4} placeholder="Describe exactly what satisfied this requirement..." />
                    </Form.Item>
                    <Form.Item name="assigneeId" label="Assign To (Client Contact)" rules={[{ required: true }]}>
                        <Select placeholder="Select client contact">
                            {users.map(u => (
                                <Select.Option key={u.id} value={u.id}>{u.fullName} ({u.role})</Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block>Send Request</Button>
                </Form>
            </Modal>
        </div>
    )
}
