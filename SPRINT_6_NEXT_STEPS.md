# Sprint 6 - Next Steps: Test Sprint 5 Reports & Build Frontend UI

## Current Status
✅ All 3 cloud integration services (AWS, Azure, GCP) implemented and deployed
✅ Backend compiles with 0 errors
✅ Frontend compiles with 0 errors
✅ Both services ready for production use

---

## Immediate Next Steps (Priority Order)

### Phase 1: Sprint 5 Report Testing ⏭️ **NEXT**

#### 1.1 Test Executive Summary PDF Report
**Endpoint:** `GET /api/reports/executive-summary/pdf`

Test Cases:
- [ ] User can download 1-page PDF
- [ ] PDF contains compliance score
- [ ] PDF contains top 5 risks
- [ ] PDF contains recommendations
- [ ] File downloads with correct name: `executive-summary.pdf`

Run:
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:3000/api/reports/executive-summary/pdf \
  -o executive-summary.pdf
```

---

#### 1.2 Test Audit Report PDF
**Endpoint:** `GET /api/reports/audit-report/pdf`

Test Cases:
- [ ] User can download 20+ page PDF
- [ ] PDF contains control assessments
- [ ] PDF contains findings and evidence
- [ ] PDF is properly formatted and readable
- [ ] File downloads as `audit-report.pdf`

---

#### 1.3 Test Control Matrix Excel
**Endpoint:** `GET /api/reports/control-matrix/excel`

Test Cases:
- [ ] User can download XLSX file
- [ ] Excel contains multiple sheets:
  - [ ] Controls summary
  - [ ] Control details
  - [ ] Evidence linked to controls
  - [ ] Statistics/metrics
- [ ] File downloads as `control-matrix.xlsx`
- [ ] Data is sortable and filterable

---

#### 1.4 Test Risk Register PDF
**Endpoint:** `GET /api/reports/risk-register/pdf`

Test Cases:
- [ ] User can download PDF
- [ ] PDF contains all risks from database
- [ ] Risks include:
  - [ ] Risk description
  - [ ] Risk score (likelihood × impact)
  - [ ] Treatment status
  - [ ] Mitigating controls
- [ ] File downloads as `risk-register.pdf`

---

### Phase 2: Frontend Cloud Integration UI 🎨

#### 2.1 Build Cloud Provider Configuration Modal

**File to Create:** `src/components/ui/cloud-integration-modal.tsx`

Component Features:
```tsx
<CloudIntegrationModal
  provider="AWS" | "AZURE" | "GCP"
  isOpen={boolean}
  onClose={() => {}}
  onConnect={(config) => {}}
  isLoading={boolean}
/>
```

**AWS Fields:**
- Access Key ID (text input)
- Secret Access Key (password input)
- Region (select dropdown)
- Test Connection button

**Azure Fields:**
- Tenant ID (UUID input)
- Client ID (UUID input)
- Client Secret (password input)
- Subscription ID (UUID input)
- Test Connection button

**GCP Fields:**
- Project ID (text input)
- Service Account JSON (textarea or file upload)
- Test Connection button

---

#### 2.2 Update Integrations Page

**File:** `src/app/(protected)/integrations/page.tsx`

Add Section:
```tsx
<div className="section">
  <h2>Cloud Provider Integrations</h2>
  <div className="grid">
    {/* AWS Card */}
    <CloudProviderCard
      provider="AWS"
      status={integrations.aws?.status}
      lastSync={integrations.aws?.lastSyncAt}
      onConnect={() => setSelectedProvider('AWS')}
      onDisconnect={handleDisconnect}
      onSync={handleSync}
    />
    
    {/* Azure Card */}
    <CloudProviderCard
      provider="AZURE"
      status={integrations.azure?.status}
      lastSync={integrations.azure?.lastSyncAt}
      onConnect={} onDisconnect={} onSync={}
    />
    
    {/* GCP Card */}
    <CloudProviderCard
      provider="GCP"
      status={integrations.gcp?.status}
      lastSync={integrations.gcp?.lastSyncAt}
      onConnect={} onDisconnect={} onSync={}
    />
  </div>
</div>
```

Card Component Features:
- [ ] Provider name and logo
- [ ] Current status (ACTIVE/INACTIVE)
- [ ] Last sync timestamp
- [ ] Connect button (if disconnected)
- [ ] Disconnect button (if connected)
- [ ] Sync button (if connected)
- [ ] Loading indicators
- [ ] Error messages

---

#### 2.3 Build Cloud Provider Card Component

**File to Create:** `src/components/ui/cloud-provider-card.tsx`

Features:
```tsx
interface CloudProviderCardProps {
  provider: 'AWS' | 'AZURE' | 'GCP';
  status: 'ACTIVE' | 'INACTIVE';
  lastSync: Date | null;
  onConnect: () => void;
  onDisconnect: () => void;
  onSync: () => void;
  isLoading?: boolean;
}
```

UI Elements:
- Cloud provider icon/logo
- Status badge (green/red)
- Last sync time display
- Action buttons
- Sync progress spinner (when syncing)

---

### Phase 3: Cloud Integration Testing 🧪

#### 3.1 Create Integration Test Script

**File:** `test-cloud-integration-flow.ts`

Test Scenarios:
```typescript
test('Connect AWS Integration', async () => {
  const response = await fetch('POST /integrations/connect', {
    body: JSON.stringify({
      provider: 'AWS',
      name: 'Production AWS',
      awsConfig: {
        accessKeyId: 'test-key',
        secretAccessKey: 'test-secret',
        region: 'us-east-1'
      }
    })
  });
  
  expect(response.status).toBe(200);
  expect(response.data.status).toBe('CONNECTED');
});

test('Sync AWS Cloud Provider', async () => {
  const response = await fetch('POST /integrations/cloud-providers/sync', {
    body: JSON.stringify({
      integrationId: 'integration-id'
    })
  });
  
  expect(response.status).toBe(200);
  expect(response.data.findingsCount).toBeGreaterThan(0);
  expect(response.data.evidenceCount).toBeGreaterThan(0);
});

test('Get Cloud Provider Status', async () => {
  const response = await fetch('GET /integrations/cloud-providers/status');
  
  expect(response.status).toBe(200);
  expect(response.data.aws).toBeDefined();
  expect(response.data.azure).toBeDefined();
  expect(response.data.gcp).toBeDefined();
});
```

---

#### 3.2 E2E Test: Complete Integration Flow

```bash
1. Start backend: npm run start (backend/)
2. Start frontend: npm run dev (root)
3. Login to dashboard
4. Navigate to Integrations
5. Connect AWS with test credentials
6. Verify status shows ACTIVE
7. Click Sync button
8. Wait for sync to complete
9. Verify evidence was created
10. Navigate to Reports
11. Generate Control Matrix Excel
12. Verify report includes cloud findings
```

---

### Phase 4: Integration Status Dashboard 📊

#### 4.1 Create Integration Status Component

**File:** `src/components/integrations/integration-status-panel.tsx`

Display:
- [ ] Number of connected integrations
- [ ] Total findings collected
- [ ] Evidence linked to controls
- [ ] Last sync time for each provider
- [ ] Sync status (success/failure)
- [ ] Error messages if sync failed

---

## API Endpoints Ready to Use

### Connect Cloud Provider
```http
POST /integrations/connect
Content-Type: application/json

{
  "provider": "AWS|AZURE|GCP",
  "name": "Integration Name",
  "awsConfig": {
    "accessKeyId": "...",
    "secretAccessKey": "...",
    "region": "us-east-1"
  }
}
```

Response:
```json
{
  "status": "CONNECTED",
  "provider": "AWS",
  "integrationId": "uuid",
  "region": "us-east-1"
}
```

---

### Sync Cloud Provider
```http
POST /integrations/cloud-providers/sync
Content-Type: application/json

{
  "integrationId": "uuid"
}
```

Response:
```json
{
  "success": true,
  "provider": "AWS",
  "findingsCount": 7,
  "evidenceCount": 12,
  "lastSync": "2024-01-15T10:30:00Z"
}
```

---

### Get Cloud Provider Status
```http
GET /integrations/cloud-providers/status
```

Response:
```json
{
  "aws": {
    "connected": true,
    "lastSync": "2024-01-15T10:30:00Z"
  },
  "azure": {
    "connected": false,
    "lastSync": null
  },
  "gcp": {
    "connected": true,
    "lastSync": "2024-01-15T09:15:00Z"
  }
}
```

---

## Testing Checklist

### Pre-Testing
- [ ] Backend running on port 3001
- [ ] Frontend running on port 3000
- [ ] Database populated with test data
- [ ] Auth token available

### Report Generation Tests
- [ ] Executive Summary PDF generates
- [ ] Audit Report PDF generates
- [ ] Control Matrix Excel generates
- [ ] Risk Register PDF generates
- [ ] All reports include correct data
- [ ] Files download with correct names

### Cloud Integration Tests
- [ ] AWS service validates credentials
- [ ] AWS service fetches 3 data sources
- [ ] AWS service maps findings to controls
- [ ] Azure service validates credentials
- [ ] Azure service fetches 3 data sources
- [ ] Azure service maps findings to controls
- [ ] GCP service validates credentials
- [ ] GCP service fetches 3 data sources
- [ ] GCP service maps findings to controls

### Frontend Tests
- [ ] Integrations page loads
- [ ] Cloud provider cards display
- [ ] Connect modal opens for each provider
- [ ] Form validation works
- [ ] Sync button works
- [ ] Status updates after sync
- [ ] Disconnect button removes integration

### End-to-End Tests
- [ ] Connect AWS → Verify in dashboard
- [ ] Sync AWS → Verify evidence created
- [ ] Generate report → Verify cloud findings included
- [ ] Repeat for Azure and GCP
- [ ] Multiple integrations work simultaneously

---

## Expected Test Results

### Report Generation
- All 4 reports generate successfully
- Files download without errors
- Content matches expected structure
- Formatting is correct and readable

### Cloud Integrations
- Each provider integrates without errors
- Findings are collected from all sources
- Control mapping creates evidence
- Status updates correctly
- Multiple integrations work together

### Frontend
- UI is responsive and functional
- All buttons work as expected
- Error handling displays properly
- User feedback is clear

---

## Estimated Time
- Report Testing: 30-45 minutes
- Frontend UI Build: 2-3 hours
- Integration Testing: 1-2 hours
- Total: 4-5 hours

---

## Success Criteria ✅

All tests pass:
- [ ] Reports generate and download successfully
- [ ] All 3 cloud integrations connect
- [ ] Cloud findings are mapped to controls
- [ ] Frontend displays integration status
- [ ] End-to-end flow works without errors
- [ ] Reports include cloud findings

Once complete, application is ready for production deployment.
