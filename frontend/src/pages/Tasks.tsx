import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Tabs, Modal, Form, Input, DatePicker, Select, App } from 'antd'
import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined, PlusOutlined } from '@ant-design/icons'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography

export default function Tasks() {
    const navigate = useNavigate()
    const { message } = App.useApp()
    const [tasks, setTasks] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [form] = Form.useForm()

    const fetchTasks = () => {
        setLoading(true)
        api.get('/tasks')
            .then(res => setTasks(res.data))
            .catch(err => message.error('Failed to load tasks'))
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchTasks() }, [])

    const handleCreate = async (values: any) => {
        try {
            await api.post('/tasks', {
                ...values,
                dueDate: values.dueDate ? values.dueDate.toISOString() : null,
                type: 'GENERAL',
                assigneeId: values.assigneeId // In real app, fetch users list
            })
            message.success('Task created')
            setModalOpen(false)
            form.resetFields()
            fetchTasks()
        } catch (error) {
            message.error('Failed create task')
        }
    }

    const handleComplete = async (id: string) => {
        try {
            await api.patch(`/tasks/${id}/status`, { status: 'COMPLETED' })
            message.success('Task completed')
            fetchTasks()
        } catch (error) {
            message.error('Failed')
        }
    }

    const columns = [
        {
            title: 'Task Name',
            dataIndex: 'title',
            key: 'title',
            render: (t: string, r: any) => (
                <a onClick={() => {
                    if (r.type === 'EVIDENCE_REVIEW') {
                        navigate('/internal-audit')
                    } else if (r.type === 'EVIDENCE_REQUEST') {
                        navigate('/evidence')
                    } else if (r.entityType === 'RISK') {
                        navigate('/risks')
                    } else {
                        // Default stay
                    }
                }} style={{ fontWeight: 'bold' }}>{t}</a>
            )
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (t: string) => <Tag>{t.replace('_', ' ')}</Tag>
        },
        {
            title: 'Due Date',
            dataIndex: 'dueDate',
            key: 'dueDate',
            render: (t: string) => (
                <span style={{ color: t && new Date(t) < new Date() ? 'red' : 'inherit' }}>
                    <CalendarOutlined style={{ marginRight: 8 }} />
                    {t ? new Date(t).toLocaleDateString() : 'No Date'}
                </span>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (t: string) => (
                <Tag color={t === 'OVERDUE' ? 'error' : t === 'COMPLETED' ? 'success' : 'processing'}>{t}</Tag>
            )
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, r: any) => (
                r.status !== 'COMPLETED' &&
                <Button size="small" type="primary" onClick={() => handleComplete(r.id)}>Complete</Button>
            )
        }
    ]

    const pendingTasks = tasks.filter(t => t.status !== 'COMPLETED')
    const completedTasks = tasks.filter(t => t.status === 'COMPLETED')

    return (
        <div>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between' }}>
                <div>
                    <Title level={3}>Worklist</Title>
                    <Text type="secondary">Central productivity hub.</Text>
                </div>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>New Task</Button>
            </div>

            <Card>
                <Tabs
                    defaultActiveKey="1"
                    items={[
                        {
                            key: '1',
                            label: <span><ClockCircleOutlined /> Pending ({pendingTasks.length})</span>,
                            children: <Table columns={columns} dataSource={pendingTasks} rowKey="id" loading={loading} />
                        },
                        {
                            key: '2',
                            label: <span><CheckCircleOutlined /> Completed ({completedTasks.length})</span>,
                            children: <Table columns={columns} dataSource={completedTasks} rowKey="id" loading={loading} />
                        }
                    ]}
                />
            </Card>

            <Modal
                title="Create Ad-hoc Task"
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="title" label="Task Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g. Review Security Policy" />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <Input.TextArea />
                    </Form.Item>
                    <Form.Item name="priority" label="Priority">
                        <Select defaultValue="MEDIUM">
                            <Select.Option value="LOW">Low</Select.Option>
                            <Select.Option value="MEDIUM">Medium</Select.Option>
                            <Select.Option value="HIGH">High</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="dueDate" label="Due Date">
                        <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                    {/* For MVP simplified, we assign to self (current user) or need a user picker. 
                Since we don't have a user picker component ready in this context easily, 
                we'll just let the backend assign to requester or a specific ID if we added an input.
                Let's omit assignee for now and handle in backend or assume self-assignment. */}
                    {/* Note: Controller expects assigneeId in the DTO? Service.create takes DTO. */}
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Create Task</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
