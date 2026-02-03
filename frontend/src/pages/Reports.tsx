import { Card, Typography, List, Button, Row, Col } from 'antd'
import { FilePdfOutlined, FileExcelOutlined, FileWordOutlined, DownloadOutlined, BarChartOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

const reports = [
    { title: 'Compliance Readiness Report', desc: 'Overall status of all active frameworks.' },
    { title: 'Control Effectiveness Report', desc: 'Detailed breakdown of control passing rates.' },
    { title: 'Evidence Register', desc: 'Complete list of all uploaded evidence and hashes.' },
    { title: 'Audit Findings Report', desc: 'Summary of internal and external audit logs.' },
    { title: 'Risk Heat Map', desc: 'Exportable version of the enterprise risk matrix.' },
]

export default function Reports() {
    return (
        <div>
            <div style={{ marginBottom: 24 }}>
                <Title level={3}>Reports & Analytics</Title>
                <Text type="secondary">Generate and export compliance documentation.</Text>
            </div>

            <Row gutter={[16, 16]}>
                {reports.map((report, idx) => (
                    <Col span={8} key={idx}>
                        <Card hoverable actions={[
                            <Button type="text" icon={<FilePdfOutlined />}>PDF</Button>,
                            <Button type="text" icon={<FileExcelOutlined />}>Excel</Button>,
                            <Button type="text" icon={<FileWordOutlined />}>Word</Button>
                        ]}>
                            <Card.Meta
                                avatar={<BarChartOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                                title={report.title}
                                description={report.desc}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>
        </div>
    )
}
