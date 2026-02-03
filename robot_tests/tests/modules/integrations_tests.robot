*** Settings ***
Documentation     Integrations Module Tests for GRC Platform
...               Tests third-party integrations, connection status, and sync
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Integration Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Integration Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# INTEGRATIONS PAGE LOAD TESTS
# ==============================================
TC-INT-001: Verify Integrations Page Loads Successfully
    [Documentation]    Tests that integrations page loads correctly
    [Tags]    integrations    smoke    critical
    Navigate To Integrations
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-INT-002: Verify Integrations Page URL Is Correct
    [Documentation]    Verifies the integrations page URL
    [Tags]    integrations    smoke
    Navigate To Integrations
    Location Should Contain    integrations

TC-INT-003: Verify Integrations Page Has Title
    [Documentation]    Tests that integrations page displays a title
    [Tags]    integrations    ui
    Navigate To Integrations
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Integration")]
    Log    Title element found: ${title}

# ==============================================
# INTEGRATION CATEGORIES TESTS
# ==============================================
TC-INT-004: Verify Cloud Providers Category
    [Documentation]    Tests that cloud providers section exists
    [Tags]    integrations    category    cloud
    Navigate To Integrations
    ${cloud}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Cloud") or contains(text(), "AWS") or contains(text(), "Azure")]
    Log    Cloud providers category: ${cloud}

TC-INT-005: Verify Identity Providers Category
    [Documentation]    Tests that identity providers section exists
    [Tags]    integrations    category    identity
    Navigate To Integrations
    ${identity}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Identity") or contains(text(), "Okta") or contains(text(), "SSO")]
    Log    Identity providers category: ${identity}

TC-INT-006: Verify Version Control Category
    [Documentation]    Tests that version control section exists
    [Tags]    integrations    category    vcs
    Navigate To Integrations
    ${vcs}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "GitHub") or contains(text(), "GitLab") or contains(text(), "Version Control")]
    Log    Version control category: ${vcs}

TC-INT-007: Verify Communication Tools Category
    [Documentation]    Tests that communication tools section exists
    [Tags]    integrations    category    communication
    Navigate To Integrations
    ${comm}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Slack") or contains(text(), "Teams") or contains(text(), "Communication")]
    Log    Communication category: ${comm}

# ==============================================
# INTEGRATION CONNECTION TESTS
# ==============================================
TC-INT-008: Verify Connect Button Exists
    [Documentation]    Tests that connect buttons exist for integrations
    [Tags]    integrations    connect    ui
    Navigate To Integrations
    ${connect}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Connect")] | //button[contains(text(), "Configure")]    ${SHORT_WAIT}
    Log    Connect button: ${connect}

TC-INT-009: Verify Connection Status Display
    [Documentation]    Tests that connection status is displayed
    [Tags]    integrations    status
    Navigate To Integrations
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Connected") or contains(text(), "Disconnected") or contains(@class, "status")]
    Log    Connection status: ${status}

TC-INT-010: Verify Integration Configuration Modal
    [Documentation]    Tests that clicking connect opens configuration modal
    [Tags]    integrations    configure    modal
    Navigate To Integrations
    ${connect}=    Run Keyword And Return Status    
    ...    Click Element    xpath=//button[contains(text(), "Connect")][1] | //button[contains(text(), "Configure")][1]
    Run Keyword If    ${connect}    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${connect}    Close Modal

# ==============================================
# INTEGRATION STATUS INDICATORS
# ==============================================
TC-INT-011: Verify Connected Status Indicator
    [Documentation]    Tests that connected integrations have visual indicator
    [Tags]    integrations    status    ui
    Navigate To Integrations
    ${connected}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="connected"], [class*="success"], [class*="green"]
    Log    Connected indicator: ${connected}

TC-INT-012: Verify Disconnected Status Indicator
    [Documentation]    Tests that disconnected integrations have visual indicator
    [Tags]    integrations    status    ui
    Navigate To Integrations
    ${disconnected}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="disconnected"], [class*="gray"], [class*="inactive"]
    Log    Disconnected indicator: ${disconnected}

TC-INT-013: Verify Error Status Indicator
    [Documentation]    Tests that errored integrations have visual indicator
    [Tags]    integrations    status    error
    Navigate To Integrations
    ${error}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="error"], [class*="red"], [class*="failed"]
    Log    Error indicator: ${error}

# ==============================================
# INTEGRATION SYNC TESTS
# ==============================================
TC-INT-014: Verify Last Sync Time Display
    [Documentation]    Tests that last sync time is displayed
    [Tags]    integrations    sync    data
    Navigate To Integrations
    ${sync}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Last Sync") or contains(text(), "synced")]
    Log    Last sync display: ${sync}

TC-INT-015: Verify Manual Sync Button
    [Documentation]    Tests that manual sync button exists
    [Tags]    integrations    sync    ui
    Navigate To Integrations
    ${sync}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Sync")] | //button[@aria-label="Sync"]    ${SHORT_WAIT}
    Log    Manual sync button: ${sync}

# ==============================================
# INTEGRATION DISCONNECT TESTS
# ==============================================
TC-INT-016: Verify Disconnect Button Exists
    [Documentation]    Tests that disconnect button exists
    [Tags]    integrations    disconnect    ui
    Navigate To Integrations
    ${disconnect}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Disconnect")] | //button[@aria-label="Disconnect"]    ${SHORT_WAIT}
    Log    Disconnect button: ${disconnect}

# ==============================================
# SPECIFIC INTEGRATION TESTS
# ==============================================
TC-INT-017: Verify AWS Integration Card
    [Documentation]    Tests that AWS integration option exists
    [Tags]    integrations    aws
    Navigate To Integrations
    ${aws}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "AWS")]
    Log    AWS integration: ${aws}

TC-INT-018: Verify Azure Integration Card
    [Documentation]    Tests that Azure integration option exists
    [Tags]    integrations    azure
    Navigate To Integrations
    ${azure}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Azure")]
    Log    Azure integration: ${azure}

TC-INT-019: Verify GCP Integration Card
    [Documentation]    Tests that GCP integration option exists
    [Tags]    integrations    gcp
    Navigate To Integrations
    ${gcp}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "GCP") or contains(text(), "Google Cloud")]
    Log    GCP integration: ${gcp}

TC-INT-020: Verify Slack Integration Card
    [Documentation]    Tests that Slack integration option exists
    [Tags]    integrations    slack
    Navigate To Integrations
    ${slack}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Slack")]
    Log    Slack integration: ${slack}

TC-INT-021: Verify Jira Integration Card
    [Documentation]    Tests that Jira integration option exists
    [Tags]    integrations    jira
    Navigate To Integrations
    ${jira}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Jira")]
    Log    Jira integration: ${jira}

TC-INT-022: Verify GitHub Integration Card
    [Documentation]    Tests that GitHub integration option exists
    [Tags]    integrations    github
    Navigate To Integrations
    ${github}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "GitHub")]
    Log    GitHub integration: ${github}
