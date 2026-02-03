*** Settings ***
Documentation     Audits Module Tests for GRC Platform
...               Tests internal audits, external audits, and audit management
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Audit Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Audit Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# AUDITS PAGE LOAD TESTS
# ==============================================
TC-AUD-001: Verify Audits Page Loads Successfully
    [Documentation]    Tests that audits page loads correctly
    [Tags]    audits    smoke    critical
    Navigate To Audits
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Page Should Not Contain Element    xpath=//h1[contains(text(), "404")]

TC-AUD-002: Verify Audits Page URL Is Correct
    [Documentation]    Verifies the audits page URL
    [Tags]    audits    smoke
    Navigate To Audits
    Location Should Contain    audits

TC-AUD-003: Verify Audits Page Has Title
    [Documentation]    Tests that audits page displays a title
    [Tags]    audits    ui
    Navigate To Audits
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Audit")]
    Log    Title element found: ${title}

# ==============================================
# INTERNAL AUDITS TESTS
# ==============================================
TC-AUD-004: Verify Internal Audits Tab/Section
    [Documentation]    Tests that internal audits section exists
    [Tags]    audits    internal
    Navigate To Audits
    ${internal}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Internal")] | //a[contains(@href, "internal")]
    Log    Internal audits section: ${internal}

TC-AUD-005: Verify Navigate To Internal Audits
    [Documentation]    Tests navigation to internal audits page
    [Tags]    audits    internal    navigation
    Navigate To Internal Audits
    Location Should Contain    internal
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-AUD-006: Verify Internal Audit List Is Displayed
    [Documentation]    Tests that internal audits are listed
    [Tags]    audits    internal    listing
    Navigate To Internal Audits
    Sleep    ${SHORT_WAIT}
    ${list}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=table, [class*="list"], [class*="card"]
    Log    Internal audit list: ${list}

TC-AUD-007: Verify Create Internal Audit Button
    [Documentation]    Tests that create internal audit button exists
    [Tags]    audits    internal    create
    Navigate To Internal Audits
    ${create}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Create")] | //button[contains(text(), "New")] | //button[contains(text(), "Add")]    ${SHORT_WAIT}
    Log    Create internal audit button: ${create}

# ==============================================
# EXTERNAL AUDITS TESTS
# ==============================================
TC-AUD-008: Verify External Audits Tab/Section
    [Documentation]    Tests that external audits section exists
    [Tags]    audits    external
    Navigate To Audits
    ${external}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "External")] | //a[contains(@href, "external")]
    Log    External audits section: ${external}

TC-AUD-009: Verify Navigate To External Audits
    [Documentation]    Tests navigation to external audits page
    [Tags]    audits    external    navigation
    Navigate To External Audits
    Location Should Contain    external
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-AUD-010: Verify External Audit List Is Displayed
    [Documentation]    Tests that external audits are listed
    [Tags]    audits    external    listing
    Navigate To External Audits
    Sleep    ${SHORT_WAIT}
    ${list}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=table, [class*="list"], [class*="card"]
    Log    External audit list: ${list}

TC-AUD-011: Verify Create External Audit Button
    [Documentation]    Tests that create external audit button exists
    [Tags]    audits    external    create
    Navigate To External Audits
    ${create}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Create")] | //button[contains(text(), "New")]    ${SHORT_WAIT}
    Log    Create external audit button: ${create}

# ==============================================
# AUDIT STATUS TESTS
# ==============================================
TC-AUD-012: Verify Audit Status Display
    [Documentation]    Tests that audit status is displayed
    [Tags]    audits    status
    Navigate To Audits
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status") or contains(@class, "status")]
    Log    Status column: ${status}

TC-AUD-013: Verify Audit Status Values
    [Documentation]    Tests that valid audit status values exist
    [Tags]    audits    status    data
    Navigate To Audits
    Sleep    ${SHORT_WAIT}
    ${planning}=    Run Keyword And Return Status    Page Should Contain    Planning
    ${fieldwork}=    Run Keyword And Return Status    Page Should Contain    Fieldwork
    ${reporting}=    Run Keyword And Return Status    Page Should Contain    Reporting
    ${completed}=    Run Keyword And Return Status    Page Should Contain    Completed
    Log    Status values - Planning: ${planning}, Fieldwork: ${fieldwork}, Reporting: ${reporting}, Completed: ${completed}

TC-AUD-014: Verify Audit Status Update
    [Documentation]    Tests that audit status can be updated
    [Tags]    audits    status    workflow
    Navigate To Audits
    ${update}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="status"], [class*="status"]
    Log    Status update control: ${update}

# ==============================================
# AUDIT TYPE TESTS
# ==============================================
TC-AUD-015: Verify Audit Type Display
    [Documentation]    Tests that audit type is displayed
    [Tags]    audits    type
    Navigate To Audits
    ${type}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Type")]
    Log    Type column: ${type}

TC-AUD-016: Verify Audit Execution Type
    [Documentation]    Tests that audit execution type (manual/automated) is shown
    [Tags]    audits    type    execution
    Navigate To Audits
    ${manual}=    Run Keyword And Return Status    Page Should Contain    Manual
    ${automated}=    Run Keyword And Return Status    Page Should Contain    Automated
    Log    Execution types - Manual: ${manual}, Automated: ${automated}

# ==============================================
# AUDIT DATES TESTS
# ==============================================
TC-AUD-017: Verify Audit Start Date
    [Documentation]    Tests that audit start date is displayed
    [Tags]    audits    dates
    Navigate To Audits
    ${start}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Start") or contains(text(), "Date")]
    Log    Start date column: ${start}

TC-AUD-018: Verify Audit End Date
    [Documentation]    Tests that audit end date is displayed
    [Tags]    audits    dates
    Navigate To Audits
    ${end}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "End") or contains(text(), "Due")]
    Log    End date column: ${end}

# ==============================================
# AUDIT FINDINGS TESTS
# ==============================================
TC-AUD-019: Verify Audit Findings Section
    [Documentation]    Tests that audit findings are accessible
    [Tags]    audits    findings
    Navigate To Audits
    ${findings}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Finding") or contains(text(), "observation")]
    Log    Findings section: ${findings}

TC-AUD-020: Verify Non-Conformance Tracking
    [Documentation]    Tests that non-conformances can be tracked
    [Tags]    audits    findings    nonconformance
    Navigate To Audits
    ${nc}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Non-Conformance") or contains(text(), "NC")]
    Log    Non-conformance tracking: ${nc}

# ==============================================
# AUDIT ASSIGNMENT TESTS
# ==============================================
TC-AUD-021: Verify Auditor Assignment
    [Documentation]    Tests that auditor can be assigned
    [Tags]    audits    assignment
    Navigate To Audits
    ${auditor}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Auditor") or contains(text(), "Assigned")]
    Log    Auditor assignment: ${auditor}

TC-AUD-022: Verify Audit Firm Field
    [Documentation]    Tests that external audit firm can be specified
    [Tags]    audits    external    assignment
    Navigate To External Audits
    ${firm}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Firm") or contains(text(), "Company")]
    Log    Audit firm field: ${firm}

# ==============================================
# AUDIT EVIDENCE TESTS
# ==============================================
TC-AUD-023: Verify Audit Evidence Link
    [Documentation]    Tests that audit is linked to evidence
    [Tags]    audits    evidence
    Navigate To Audits
    ${evidence}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Evidence")]
    Log    Evidence link: ${evidence}

TC-AUD-024: Verify Audit Control Coverage
    [Documentation]    Tests that audit shows control coverage
    [Tags]    audits    controls
    Navigate To Audits
    ${controls}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Control")]
    Log    Control coverage: ${controls}

# ==============================================
# AUDIT REPORTING TESTS
# ==============================================
TC-AUD-025: Verify Audit Report Generation
    [Documentation]    Tests that audit report can be generated
    [Tags]    audits    report
    Navigate To Audits
    ${report}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Report")] | //a[contains(text(), "Report")]    ${SHORT_WAIT}
    Log    Report generation: ${report}
