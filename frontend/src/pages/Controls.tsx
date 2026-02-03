import { useEffect, useState } from 'react'
import { Table, Card, Typography, Tag, Button, Space, Modal, Layout, Menu, Input } from 'antd'
import { BookOutlined, SearchOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import api from '../services/api'

const { Title, Text } = Typography
const { Sider, Content } = Layout

export default function Controls() {
  const [frameworks, setFrameworks] = useState<any[]>([])
  const [controls, setControls] = useState<any[]>([])
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [searchText, setSearchText] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [fwRes, ctrlRes] = await Promise.all([
        api.get('/frameworks'),
        api.get('/controls')
      ])

      setFrameworks(fwRes.data)
      setControls(ctrlRes.data)

      if (fwRes.data.length > 0) {
        setSelectedFrameworkId(fwRes.data[0].id)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // Filter controls based on selection and search
  const filteredControls = controls.filter(c => {
    const matchesFramework = c.frameworkId === selectedFrameworkId
    const matchesSearch = c.title.toLowerCase().includes(searchText.toLowerCase()) ||
      c.controlCode.toLowerCase().includes(searchText.toLowerCase()) ||
      c.description.toLowerCase().includes(searchText.toLowerCase())
    return matchesFramework && matchesSearch
  })

  const columns = [
    {
      title: 'Control Code',
      dataIndex: 'controlCode',
      key: 'controlCode',
      width: 120,
      render: (text: string) => <Tag color="blue" style={{ fontWeight: 'bold' }}>{text}</Tag>,
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <Text type="secondary" ellipsis={{ tooltip: text }}>{text}</Text>,
    },
    {
      title: 'Evidence Required',
      dataIndex: 'evidenceRequired',
      key: 'evidenceRequired',
      render: (text: string) => (
        <Tag icon={<BookOutlined />} color="default">{text || 'N/A'}</Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_: any, record: any) => (
        <Button size="small" onClick={() => {
          Modal.info({
            title: `${record.controlCode} - ${record.title} `,
            content: (
              <div>
                <p><strong>Requirement:</strong> {record.description}</p>
                <br />
                <p><strong>Required Evidence:</strong> {record.evidenceRequired}</p>

                <div style={{ marginTop: 16, borderTop: '1px solid #eee', paddingTop: 12 }}>
                  <Text strong>Cross-Framework Mappings:</Text>
                  {record.sourceMappings?.length === 0 && record.targetMappings?.length === 0 && <p style={{ color: '#999' }}>No mappings defined.</p>}

                  {record.sourceMappings?.map((m: any) => (
                    <div key={m.id} style={{ marginTop: 4 }}>
                      <Tag>{m.targetControl.framework.name}</Tag> {m.targetControl.controlCode}
                      <Tag style={{ marginLeft: 8 }}>{m.type}</Tag>
                    </div>
                  ))}
                  {record.targetMappings?.map((m: any) => (
                    <div key={m.id} style={{ marginTop: 4 }}>
                      <Tag>{m.sourceControl.framework.name}</Tag> {m.sourceControl.controlCode}
                      <Tag style={{ marginLeft: 8 }}>{m.type}</Tag>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 16 }}>
                  <Tag color="green">Active</Tag>
                  <Tag color="blue">Not Started</Tag>
                </div>
              </div>
            ),
            width: 600,
          })
        }}>Details</Button>
      ),
    },
  ]

  const selectedFramework = frameworks.find(f => f.id === selectedFrameworkId)

  return (
    <Layout style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', height: 'calc(100vh - 120px)' }}>
      <Sider width={280} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0' }}>
          <Title level={5} style={{ margin: 0 }}>Compliance Library</Title>
          <Text type="secondary" style={{ fontSize: 12 }}>Select a standard to view controls</Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedFrameworkId]}
          onClick={({ key }) => setSelectedFrameworkId(key)}
          style={{ border: 'none' }}
          items={frameworks.map(fw => ({
            key: fw.id,
            icon: <SafetyCertificateOutlined />,
            label: fw.name,
            title: fw.description
          }))}
        />
      </Sider>

      <Content style={{ padding: 24, overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={3} style={{ marginBottom: 4 }}>
              {selectedFramework?.name || 'Loading...'}
            </Title>
            <Text type="secondary">{selectedFramework?.description}</Text>
          </div>
          <Space>
            <Input
              prefix={<SearchOutlined />}
              placeholder="Search policies..."
              style={{ width: 250 }}
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
            />
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={filteredControls}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          size="middle"
        />
      </Content>
    </Layout>
  )
}
