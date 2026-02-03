import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Modal, Form, Input, Select, App } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import api from '../services/api'

const { Title } = Typography

const roleColors: Record<string, string> = {
    ORG_ADMIN: 'purple',
    CONTROL_OWNER: 'blue',
    INTERNAL_AUDITOR: 'orange',
    EXTERNAL_AUDITOR: 'green',
    VIEWER: 'default',
}

export default function Users() {
    const { message } = App.useApp()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [form] = Form.useForm()

    const fetchData = () => {
        api.get('/organizations/users')
            .then(res => setUsers(res.data))
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchData() }, [])

    const handleCreate = async (values: any) => {
        try {
            await api.post('/organizations/users', values)
            message.success('User added!')
            setModalOpen(false)
            form.resetFields()
            fetchData()
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Failed')
        }
    }

    const columns = [
        { title: 'Name', dataIndex: 'fullName', key: 'fullName' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        {
            title: 'Role',
            dataIndex: 'role',
            key: 'role',
            render: (role: string) => <Tag color={roleColors[role]}>{role.replace(/_/g, ' ')}</Tag>,
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (active: boolean) => <Tag color={active ? 'green' : 'red'}>{active ? 'Active' : 'Inactive'}</Tag>,
        },
        {
            title: 'Joined',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (d: string) => new Date(d).toLocaleDateString(),
        },
    ]

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <Title level={3}>User Management</Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                    Add User
                </Button>
            </div>

            <Card>
                <Table
                    columns={columns}
                    dataSource={users}
                    rowKey="id"
                    loading={loading}
                />
            </Card>

            <Modal
                title="Add User"
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
                        <Input.Password />
                    </Form.Item>
                    <Form.Item name="role" label="Role" rules={[{ required: true }]}>
                        <Select>
                            <Select.Option value="ORG_ADMIN">Org Admin</Select.Option>
                            <Select.Option value="CONTROL_OWNER">Control Owner</Select.Option>
                            <Select.Option value="INTERNAL_AUDITOR">Internal Auditor</Select.Option>
                            <Select.Option value="EXTERNAL_AUDITOR">External Auditor</Select.Option>
                            <Select.Option value="VIEWER">Viewer</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Create User</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}
