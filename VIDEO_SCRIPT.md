# 🎬 GRC Platform - Video Demo Script

## Video Details
- **Duration**: 8-10 minutes
- **Format**: Screen recording with voiceover
- **Resolution**: 1920x1080 (Full HD)
- **Tools**: Loom, OBS, or Camtasia

---

## Pre-Recording Checklist

```bash
# 1. Reset demo data
npm run db:seed

# 2. Start application
npm run dev

# 3. Open browser in incognito mode
open -na "Google Chrome" --args --incognito http://localhost:3000

# 4. Set browser zoom to 100%
# 5. Hide bookmarks bar
# 6. Close unnecessary tabs
```

---

## VIDEO SCRIPT

### 🎬 INTRO (0:00 - 0:30)

**[SCREEN: Landing page or logo slide]**

> "Hi, I'm [Your Name], and I'm excited to show you TrustLock - the all-in-one platform that makes compliance simple.
>
> Whether you're pursuing SOC 2, ISO 27001, or HIPAA certification, TrustLock automates the heavy lifting so you can focus on building your business.
>
> Let me show you how it works."

---

### 🎬 LOGIN & DASHBOARD (0:30 - 1:30)

**[SCREEN: Login page]**

> "Let's log in as an Organization Admin - this is typically your Head of Security or Compliance."

**[ACTION: Type admin@acme.com, password, click Sign In]**

**[SCREEN: Dashboard]**

> "This is your command center. At a glance, you can see:
> 
> - Your overall compliance score - we're at 85% right now
> - Active audits in progress - we have 2 ongoing
> - Pending tasks that need attention - 5 items
> - And a breakdown of your controls by status
>
> Everything your leadership team needs for board reporting is right here."

---

### 🎬 CONTROLS (1:30 - 3:00)

**[ACTION: Click "Controls" in sidebar]**

> "Controls are at the heart of any compliance program. These are the security measures you have in place.
>
> What makes TrustLock special is framework mapping. See this 'Access Control Policy' control? It's mapped to BOTH SOC 2 AND ISO 27001.
>
> That means when you satisfy this control once, you're making progress on both certifications simultaneously. No duplicate work."

**[ACTION: Click on a control to view details]**

> "Clicking into a control, you see:
> - The description and requirements
> - Who owns this control
> - The current status in the approval workflow
> - And all the evidence that's been collected
>
> Everything auditors need is right here."

---

### 🎬 AUTOMATED TESTS (3:00 - 4:30)

**[ACTION: Click "Tests" in sidebar]**

> "Now, this is where TrustLock really shines - automated compliance testing.
>
> We connect directly to your cloud infrastructure - AWS, Azure, GCP - and run tests automatically.
>
> Look at these tests - MFA enforcement, encryption at rest, S3 bucket access. These run continuously, not just during audit season.
>
> When a test passes, evidence is automatically captured and attached to the relevant controls. When something fails, you get notified immediately so you can fix it before the auditor finds it."

**[ACTION: Point out PASSED, FAILED, RUNNING statuses]**

> "See this failed test? Your team gets alerted, fixes the issue, and the next test run captures the fix. That's continuous compliance."

---

### 🎬 EVIDENCE COLLECTION (4:30 - 5:30)

**[ACTION: Click "Evidence Tasks" in sidebar]**

> "Not everything can be automated. Some evidence - like background check policies or training records - needs manual collection.
>
> That's where Evidence Tasks come in. Assign tasks to team members with due dates. They upload the evidence. Auditors review and approve.
>
> A clear workflow with full visibility. No more chasing people via email."

---

### 🎬 VENDOR MANAGEMENT (5:30 - 6:30)

**[ACTION: Click "Vendors" in sidebar]**

> "Third-party risk is a critical part of any compliance program. Who has access to your data?
>
> With TrustLock, you track all your vendors, their risk levels, and exactly what data they can access.
>
> You can run assessments, collect SOC 2 reports from vendors, and maintain a clear picture of your supply chain risk."

**[ACTION: Show vendor details]**

> "For critical vendors like payment processors, you'll want to review their security posture regularly. TrustLock reminds you when it's time."

---

### 🎬 TRUST VAULT (6:30 - 7:30)

**[ACTION: Click "Trust Vault" in sidebar]**

> "All your compliance artifacts live in the Trust Vault - certificates, policies, audit reports, penetration test results.
>
> Notice the expiry tracking. Your SOC 2 certificate expires in December? You'll know months in advance.
>
> And when an auditor asks for a document, you find it in seconds, not hours."

### 🎬 AUDIT PACK EXPORT (7:30 - 8:00)

**[ACTION: Click "Download Audit Pack" button in Dashboard header]**

> "When the audit day arrives, you don't need to scramble. With a single click on 'Download Audit Pack', TrustLock gathers everything your auditor needs.
>
> Policies, Control Definitions, Evidence links, Risk Registers - all bundled into a structured ZIP file. You can simply hand this over to your external auditor. It saves weeks of back-and-forth emails."

---

### 🎬 PRIVACY & DPDP (8:00 - 9:00)

**[ACTION: Click "Privacy (DPDP)" in sidebar]**

> "And we don't just stop at security. We cover Privacy too, including India's new DPDP Act.
>
> Here in the Privacy module, you can manage:
> - **Consent Records**: A verifiable log of user consents.
> - **ROPA (Records of Processing Activities)**: Mapping your internal data flows and lawful basis.
> - **DSR Requests**: Managing citizen requests like data erasure or access, with strict SLA tracking.
>
> It's a complete privacy office right inside your GRC platform."

---

### 🎬 INTEGRATIONS (9:00 - 9:30)

**[ACTION: Click "Integrations" in sidebar]**

> "TrustLock integrates with the tools you already use.
>
> Cloud providers like AWS and Azure for infrastructure tests. Identity providers like Okta and Google for access reviews. Version control like GitHub for code security.
>
> Connect once, and evidence flows automatically into your compliance program."

---

### 🎬 CLOSING (8:30 - 9:00)

**[SCREEN: Dashboard or custom slide]**

> "That's TrustLock - your path to faster, easier, and more affordable compliance.
>
> To recap:
> - Unified dashboard for real-time compliance visibility
> - Automated tests that monitor continuously
> - Streamlined workflows for evidence collection
> - Full vendor risk management
> - All your documents in one secure vault
>
> Ready to see how TrustLock can transform your compliance program? Click the link below to schedule a personalized demo.
>
> Thanks for watching!"

---

## Post-Recording Checklist

- [ ] Review for any sensitive data visible on screen
- [ ] Add intro/outro slides with logo
- [ ] Add background music (subtle, professional)
- [ ] Add captions for accessibility
- [ ] Export in 1080p
- [ ] Create 2-minute highlights version for social media

---

## Alternative Short Versions

### 2-Minute Highlight Reel
1. Dashboard overview (20s)
2. Controls + framework mapping (30s)
3. Automated tests (30s)
4. Evidence workflow (20s)
5. CTA (20s)

### 30-Second Social Clip
1. Hook: "Still doing compliance manually?" (5s)
2. Dashboard flash (5s)
3. Automated test running (10s)
4. Key stat: "80% less manual work" (5s)
5. CTA: "Try TrustLock free" (5s)

---

## B-Roll Suggestions

- Person typing on laptop (compliance work)
- Team meeting discussing security
- Server room or cloud visualization
- Green checkmarks appearing
- Certificate/award imagery

---

*Script Version: 1.0 | Last Updated: January 2026*
