import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Modal, Form, Input, message } from 'antd'
import api from '../services/api'

const { Title } = Typography
const { TextArea } = Input

export default function InternalAudit() {
    const [evidence, setEvidence] = useState([])
    const [loading, setLoading] = useState(true)
    const [reviewModal, setReviewModal] = useState<any>(null)
    const [form] = Form.useForm()

    const fetchData = () => {
        api.get('/evidence')
            .then(res => {
                // Only show SUBMITTED evidence for internal review
                setEvidence(res.data.filter((e: any) => e.status === 'SUBMITTED'))
            })
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchData() }, [])

    const handleReview = async (values: any) => {
        try {
            await api.post(`/reviews/${reviewModal.id}`, {
                decision: values.decision,
                comments: values.comments,
            })
            message.success('Review submitted!')
            setReviewModal(null)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Review failed')
        }
    }

    const columns = [
        { title: 'Title', dataIndex: 'title', key: 'title' },
        {
            title: 'Control',
            dataIndex: ['control', 'controlCode'],
            key: 'control',
            render: (text: string) => <Tag color="blue">{text}</Tag>,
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
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: any) => (
                <Button type="primary" onClick={() => setReviewModal(record)}>
                    Review
                </Button>
            ),
        },
    ]

    return (
        <div>
            <Title level={3}>Internal Audit Queue</Title>
            <p style={{ marginBottom: 24, color: '#666' }}>
                Review submitted evidence and approve or reject.
            </p>

            <Card>
                <Table
                    columns={columns}
                    dataSource={evidence}
                    rowKey="id"
                    loading={loading}
                    locale={{ emptyText: 'No pending reviews' }}
                />
            </Card>

            <Modal
                title={`Review Evidence: ${reviewModal?.title}`}
                open={!!reviewModal}
                onCancel={() => setReviewModal(null)}
                footer={null}
                width={700}
            >
                {reviewModal && (
                    <Card size="small" style={{ marginBottom: 16, background: '#f5f5f5' }}>
                        <Title level={5}>{reviewModal.control.controlCode} - {reviewModal.control.title}</Title>
                        <p><strong>Requirement:</strong> {reviewModal.control.description}</p>
                        <p><strong>Expected Evidence:</strong> {reviewModal.control.evidenceRequired}</p>
                    </Card>
                )}
                <Form form={form} layout="vertical" onFinish={handleReview}>
                    <Form.Item
                        name="comments"
                        label="Comments (mandatory)"
                        rules={[{ required: true, min: 10, message: 'Minimum 10 characters' }]}
                    >
                        <TextArea rows={4} placeholder="Provide review comments..." />
                    </Form.Item>
                    <Form.Item name="decision" label="Decision" rules={[{ required: true }]}>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <Button
                                type="primary"
                                style={{ background: '#138808' }}
                                onClick={() => { form.setFieldValue('decision', 'APPROVE'); form.submit() }}
                            >
                                Approve
                            </Button>
                            <Button
                                danger
                                onClick={() => { form.setFieldValue('decision', 'REJECT'); form.submit() }}
                            >
                                Reject
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
