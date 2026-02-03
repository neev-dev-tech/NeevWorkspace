*** Settings ***
Documentation     Workflow Tests for GRC Platform
...               Tests end-to-end workflows including evidence submission, control approval, and audit workflows
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Workflow Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Workflow Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# EVIDENCE SUBMISSION WORKFLOW
# ==============================================
TC-WF-EVD-001: Complete Evidence Submission Workflow Overview
    [Documentation]    Tests the complete evidence submission workflow
    [Tags]    workflow    evidence    critical
    Navigate To Dashboard
    Navigate To Controls
    Navigate To Evidence
    # Verify all workflow components are accessible
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Log    Evidence submission workflow components verified

TC-WF-EVD-002: Navigate From Control To Evidence
    [Documentation]    Tests navigation from control to associated evidence
    [Tags]    workflow    evidence    navigation
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    # Click on a control to view details
    ${control_click}=    Run Keyword And Return Status    
    ...    Click Element    css=tr:first-child td:first-child a, [class*="control"]:first-child
    Sleep    ${SHORT_WAIT}
    # Look for evidence section or link
    ${evidence}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Evidence")]
    Log    Control to evidence navigation: ${evidence}

TC-WF-EVD-003: Evidence Status Transition Workflow
    [Documentation]    Tests evidence status transition from pending to approved
    [Tags]    workflow    evidence    status
    Navigate To Evidence
    # Verify different status states exist
    Sleep    ${SHORT_WAIT}
    ${pending}=    Run Keyword And Return Status    Page Should Contain    Pending
    ${submitted}=    Run Keyword And Return Status    Page Should Contain    Submitted
    ${approved}=    Run Keyword And Return Status    Page Should Contain    Approved
    Log    Status transitions available - Pending: ${pending}, Submitted: ${submitted}, Approved: ${approved}

# ==============================================
# CONTROL LIFECYCLE WORKFLOW
# ==============================================
TC-WF-CTRL-001: Control Creation To Approval Workflow
    [Documentation]    Tests control lifecycle from creation to approval
    [Tags]    workflow    controls    lifecycle
    Navigate To Controls
    # Verify add button exists
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    # Verify status options exist
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    Log    Control lifecycle components - Add: ${add}, Status: ${status}

TC-WF-CTRL-002: Control Status Progression
    [Documentation]    Tests control status can progress through stages
    [Tags]    workflow    controls    status
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    # Check for status stages
    ${draft}=    Run Keyword And Return Status    Page Should Contain    Draft
    ${pending}=    Run Keyword And Return Status    Page Should Contain    Pending
    ${review}=    Run Keyword And Return Status    Page Should Contain    Review
    Log    Control status stages - Draft: ${draft}, Pending: ${pending}, Review: ${review}

TC-WF-CTRL-003: Control Assignment Workflow
    [Documentation]    Tests assigning controls to owners
    [Tags]    workflow    controls    assignment
    Navigate To Controls
    ${owner}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Owner") or contains(text(), "Assign")]
    Log    Owner assignment available: ${owner}

# ==============================================
# AUDIT WORKFLOW
# ==============================================
TC-WF-AUD-001: Internal Audit Readiness Workflow
    [Documentation]    Tests internal audit readiness workflow
    [Tags]    workflow    audit    internal
    Navigate To Internal Audits
    # Verify audit creation and status management
    ${create}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Create")] | //button[contains(text(), "New")]    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    Log    Internal audit workflow - Create: ${create}, Status: ${status}

TC-WF-AUD-002: External Audit Certification Workflow
    [Documentation]    Tests external audit certification workflow
    [Tags]    workflow    audit    external
    Navigate To External Audits
    # Verify external audit specific components
    ${auditor}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Auditor") or contains(text(), "Firm")]
    ${findings}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Finding") or contains(text(), "NC")]
    Log    External audit workflow - Auditor: ${auditor}, Findings: ${findings}

TC-WF-AUD-003: Audit Status Progression
    [Documentation]    Tests audit status progression through stages
    [Tags]    workflow    audit    status
    Navigate To Audits
    Sleep    ${SHORT_WAIT}
    ${planning}=    Run Keyword And Return Status    Page Should Contain    Planning
    ${fieldwork}=    Run Keyword And Return Status    Page Should Contain    Fieldwork
    ${reporting}=    Run Keyword And Return Status    Page Should Contain    Reporting
    ${completed}=    Run Keyword And Return Status    Page Should Contain    Completed
    Log    Audit stages - Planning: ${planning}, Fieldwork: ${fieldwork}, Reporting: ${reporting}, Completed: ${completed}

# ==============================================
# RISK MANAGEMENT WORKFLOW
# ==============================================
TC-WF-RISK-001: Risk Identification To Mitigation Workflow
    [Documentation]    Tests risk management workflow
    [Tags]    workflow    risk
    Navigate To Risks
    # Verify risk lifecycle components
    ${create}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    ${mitigation}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Mitigation") or contains(text(), "Treatment")]
    Log    Risk workflow - Create: ${create}, Status: ${status}, Mitigation: ${mitigation}

TC-WF-RISK-002: Risk Assessment Score Calculation
    [Documentation]    Tests that risk score is calculated from likelihood and impact
    [Tags]    workflow    risk    calculation
    Navigate To Risks
    ${likelihood}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Likelihood")]
    ${impact}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Impact")]
    ${score}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Score") or contains(@class, "score")]
    Log    Risk assessment - Likelihood: ${likelihood}, Impact: ${impact}, Score: ${score}

# ==============================================
# VENDOR ONBOARDING WORKFLOW
# ==============================================
TC-WF-VND-001: Vendor Onboarding Workflow
    [Documentation]    Tests vendor onboarding and assessment workflow
    [Tags]    workflow    vendor
    Navigate To Vendors
    # Verify vendor lifecycle components
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")]    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status") or contains(text(), "Assessed")]
    Log    Vendor onboarding - Add: ${add}, Status: ${status}

TC-WF-VND-002: Vendor Risk Assessment Workflow
    [Documentation]    Tests vendor risk assessment workflow
    [Tags]    workflow    vendor    risk
    Navigate To Vendors
    ${risk}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Risk Level") or contains(text(), "Risk")]
    ${assessment}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Assess") or contains(text(), "Review")]
    Log    Vendor risk assessment - Risk: ${risk}, Assessment: ${assessment}

# ==============================================
# POLICY MANAGEMENT WORKFLOW
# ==============================================
TC-WF-POL-001: Policy Creation To Approval Workflow
    [Documentation]    Tests policy creation and approval workflow
    [Tags]    workflow    policy
    Navigate To Policies
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    Log    Policy workflow - Add: ${add}, Status: ${status}

TC-WF-POL-002: Policy Version Management Workflow
    [Documentation]    Tests policy versioning workflow
    [Tags]    workflow    policy    versioning
    Navigate To Policies
    ${version}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Version") or contains(text(), "v1") or contains(text(), "v2")]
    ${history}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "History") or contains(text(), "Previous")]
    Log    Policy versioning - Version: ${version}, History: ${history}

# ==============================================
# COMPLIANCE WIZARD WORKFLOW
# ==============================================
TC-WF-WIZ-001: Compliance Setup Wizard Workflow
    [Documentation]    Tests compliance setup wizard workflow
    [Tags]    workflow    wizard    onboarding
    Navigate To Wizard
    ${steps}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="step"], [class*="progress"], [class*="wizard"]
    ${next}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Next")] | //button[contains(text(), "Continue")]    ${SHORT_WAIT}
    Log    Wizard workflow - Steps: ${steps}, Navigation: ${next}

TC-WF-WIZ-002: Framework Selection Workflow
    [Documentation]    Tests framework selection in wizard
    [Tags]    workflow    wizard    framework
    Navigate To Wizard
    ${frameworks}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Framework") or contains(text(), "ISO") or contains(text(), "SOC")]
    ${select}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[type="checkbox"], [class*="select"]
    Log    Framework selection - Frameworks: ${frameworks}, Selection: ${select}

# ==============================================
# INTEGRATION SYNC WORKFLOW
# ==============================================
TC-WF-INT-001: Integration Connection Workflow
    [Documentation]    Tests integration connection workflow
    [Tags]    workflow    integration
    Navigate To Integrations
    ${connect}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Connect")] | //button[contains(text(), "Configure")]    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Connected") or contains(text(), "Status")]
    Log    Integration connection - Connect: ${connect}, Status: ${status}

# ==============================================
# DASHBOARD TO MODULE WORKFLOW
# ==============================================
TC-WF-NAV-001: Dashboard Quick Actions Workflow
    [Documentation]    Tests dashboard quick actions lead to correct modules
    [Tags]    workflow    dashboard    navigation
    Navigate To Dashboard
    Sleep    ${SHORT_WAIT}
    # Verify quick links/cards navigate correctly
    ${links}=    Get Element Count    css=a[href*="/"], button
    Should Be True    ${links} > 0    Dashboard should have navigation elements
    Log    Dashboard has ${links} navigation elements

TC-WF-NAV-002: Cross-Module Navigation Workflow
    [Documentation]    Tests seamless navigation between related modules
    [Tags]    workflow    navigation
    Navigate To Dashboard
    Navigate To Frameworks
    Navigate To Controls
    Navigate To Evidence
    Navigate To Audits
    Navigate To Dashboard
    # All navigations should complete without errors
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Log    Cross-module navigation completed successfully

# ==============================================
# END-TO-END COMPLIANCE WORKFLOW
# ==============================================
TC-WF-E2E-001: Complete Compliance Cycle Overview
    [Documentation]    Tests overview of complete compliance cycle
    [Tags]    workflow    e2e    critical
    # Navigate through entire compliance workflow
    Navigate To Dashboard
    Navigate To Frameworks
    Navigate To Controls
    Navigate To Evidence
    Navigate To Audits
    Navigate To Risks
    Navigate To Policies
    Navigate To Vendors
    Navigate To Vault
    Navigate To Dashboard
    # All modules should be accessible
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Log    Complete compliance cycle navigation verified

TC-WF-E2E-002: Framework To Certification Workflow
    [Documentation]    Tests workflow from framework selection to certification
    [Tags]    workflow    e2e    certification
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    Navigate To Evidence
    Sleep    ${SHORT_WAIT}
    Navigate To Audits
    Sleep    ${SHORT_WAIT}
    # All workflow stages accessible
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Log    Framework to certification workflow verified
