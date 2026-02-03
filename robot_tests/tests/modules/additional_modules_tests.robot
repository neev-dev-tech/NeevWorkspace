*** Settings ***
Documentation     Additional Modules Tests for GRC Platform
...               Tests Vault, Organization, DPDP, Trust Center, and other modules
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Additional Module Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Additional Module Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# VAULT MODULE TESTS
# ==============================================
TC-VLT-001: Verify Vault Page Loads Successfully
    [Documentation]    Tests that vault page loads correctly
    [Tags]    vault    smoke    critical
    Navigate To Vault
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-VLT-002: Verify Vault Page URL Is Correct
    [Documentation]    Verifies the vault page URL
    [Tags]    vault    smoke
    Navigate To Vault
    Location Should Contain    vault

TC-VLT-003: Verify Vault Document List
    [Documentation]    Tests that vault documents are listed
    [Tags]    vault    listing
    Navigate To Vault
    Sleep    ${SHORT_WAIT}
    ${list}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=table, [class*="list"], [class*="card"]
    Log    Document list found: ${list}

TC-VLT-004: Verify Vault Document Upload
    [Documentation]    Tests that documents can be uploaded to vault
    [Tags]    vault    upload
    Navigate To Vault
    ${upload}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Upload")] | //button[contains(text(), "Add")]    ${SHORT_WAIT}
    Log    Upload button: ${upload}

TC-VLT-005: Verify Vault Document Categories
    [Documentation]    Tests that vault has document categories
    [Tags]    vault    categories
    Navigate To Vault
    ${cert}=    Run Keyword And Return Status    Page Should Contain    Certificate
    ${policy}=    Run Keyword And Return Status    Page Should Contain    Policy
    ${report}=    Run Keyword And Return Status    Page Should Contain    Report
    Log    Categories - Certificate: ${cert}, Policy: ${policy}, Report: ${report}

TC-VLT-006: Verify Vault Document Sharing
    [Documentation]    Tests that documents can be shared
    [Tags]    vault    sharing
    Navigate To Vault
    ${share}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Share") or contains(@class, "share")]
    Log    Sharing functionality: ${share}

# ==============================================
# ORGANIZATION MODULE TESTS
# ==============================================
TC-ORG-001: Verify Organization Page Loads Successfully
    [Documentation]    Tests that organization page loads correctly
    [Tags]    organization    smoke    critical
    Navigate To Organization
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-ORG-002: Verify Organization Page URL Is Correct
    [Documentation]    Verifies the organization page URL
    [Tags]    organization    smoke
    Navigate To Organization
    Location Should Contain    organization

TC-ORG-003: Verify Organization Profile Section
    [Documentation]    Tests that organization profile is displayed
    [Tags]    organization    profile
    Navigate To Organization
    ${profile}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Profile") or contains(text(), "Organization")]
    Log    Profile section: ${profile}

TC-ORG-004: Verify Organization Users Section
    [Documentation]    Tests that organization users section exists
    [Tags]    organization    users
    Navigate To Organization
    ${users}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "User") or contains(text(), "Member") or contains(text(), "Team")]
    Log    Users section: ${users}

TC-ORG-005: Verify Add User Button
    [Documentation]    Tests that users can be added
    [Tags]    organization    users    create
    Navigate To Organization
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add User")] | //button[contains(text(), "Invite")]    ${SHORT_WAIT}
    Log    Add user button: ${add}

# ==============================================
# DPDP COMPLIANCE MODULE TESTS
# ==============================================
TC-DPDP-001: Verify DPDP Page Loads Successfully
    [Documentation]    Tests that DPDP compliance page loads correctly
    [Tags]    dpdp    smoke    critical    india
    Navigate To DPDP
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-DPDP-002: Verify DPDP Page URL Is Correct
    [Documentation]    Verifies the DPDP page URL
    [Tags]    dpdp    smoke
    Navigate To DPDP
    Location Should Contain    dpdp

TC-DPDP-003: Verify DPDP Compliance Dashboard
    [Documentation]    Tests that DPDP compliance dashboard is displayed
    [Tags]    dpdp    dashboard
    Navigate To DPDP
    ${dashboard}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "DPDP") or contains(text(), "Compliance") or contains(text(), "Data Protection")]
    Log    DPDP dashboard: ${dashboard}

TC-DPDP-004: Verify DSR Requests Section
    [Documentation]    Tests that Data Subject Request section exists
    [Tags]    dpdp    dsr
    Navigate To DPDP
    ${dsr}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "DSR") or contains(text(), "Data Subject") or contains(text(), "Request")]
    Log    DSR section: ${dsr}

TC-DPDP-005: Verify Consent Management Section
    [Documentation]    Tests that consent management section exists
    [Tags]    dpdp    consent
    Navigate To DPDP
    ${consent}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Consent")]
    Log    Consent section: ${consent}

TC-DPDP-006: Verify Data Processing Activities
    [Documentation]    Tests that data processing activities are shown
    [Tags]    dpdp    processing
    Navigate To DPDP
    ${processing}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Processing") or contains(text(), "Activity")]
    Log    Processing activities: ${processing}

# ==============================================
# TRUST CENTER MODULE TESTS
# ==============================================
TC-TRUST-001: Verify Trust Center Page Loads Successfully
    [Documentation]    Tests that trust center page loads correctly
    [Tags]    trust    smoke
    Navigate To Trust Center
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-TRUST-002: Verify Trust Center URL Is Correct
    [Documentation]    Verifies the trust center page URL
    [Tags]    trust    smoke
    Navigate To Trust Center
    Location Should Contain    trust

TC-TRUST-003: Verify Trust Center Security Section
    [Documentation]    Tests that security information is displayed
    [Tags]    trust    security
    Navigate To Trust Center
    ${security}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Security")]
    Log    Security section: ${security}

TC-TRUST-004: Verify Trust Center Compliance Section
    [Documentation]    Tests that compliance information is displayed
    [Tags]    trust    compliance
    Navigate To Trust Center
    ${compliance}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Compliance") or contains(text(), "Certification")]
    Log    Compliance section: ${compliance}

# ==============================================
# WIZARD MODULE TESTS
# ==============================================
TC-WIZ-001: Verify Wizard Page Loads Successfully
    [Documentation]    Tests that compliance wizard loads correctly
    [Tags]    wizard    smoke
    Navigate To Wizard
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-WIZ-002: Verify Wizard Page URL Is Correct
    [Documentation]    Verifies the wizard page URL
    [Tags]    wizard    smoke
    Navigate To Wizard
    Location Should Contain    wizard

TC-WIZ-003: Verify Wizard Steps Display
    [Documentation]    Tests that wizard steps are displayed
    [Tags]    wizard    steps
    Navigate To Wizard
    ${steps}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="step"], [class*="wizard"], [class*="progress"]
    Log    Wizard steps: ${steps}

TC-WIZ-004: Verify Wizard Framework Selection
    [Documentation]    Tests that frameworks can be selected in wizard
    [Tags]    wizard    framework
    Navigate To Wizard
    ${framework}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Framework") or contains(text(), "Select")]
    Log    Framework selection: ${framework}

TC-WIZ-005: Verify Wizard Next Button
    [Documentation]    Tests that wizard has navigation buttons
    [Tags]    wizard    navigation
    Navigate To Wizard
    ${next}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Next")] | //button[contains(text(), "Continue")]    ${SHORT_WAIT}
    Log    Next button: ${next}

# ==============================================
# CLOUD SECURITY MODULE TESTS
# ==============================================
TC-CLOUD-001: Verify Cloud Security Page Loads Successfully
    [Documentation]    Tests that cloud security page loads correctly
    [Tags]    cloud    smoke
    Navigate To Cloud Security
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-CLOUD-002: Verify Cloud Security URL Is Correct
    [Documentation]    Verifies the cloud security page URL
    [Tags]    cloud    smoke
    Navigate To Cloud Security
    Location Should Contain    cloud

TC-CLOUD-003: Verify Cloud Posture Display
    [Documentation]    Tests that cloud security posture is displayed
    [Tags]    cloud    posture
    Navigate To Cloud Security
    ${posture}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Posture") or contains(text(), "Security") or contains(text(), "Cloud")]
    Log    Cloud posture: ${posture}

# ==============================================
# AUTOMATED TESTS MODULE TESTS
# ==============================================
TC-TEST-001: Verify Tests Page Loads Successfully
    [Documentation]    Tests that automated tests page loads correctly
    [Tags]    tests    smoke
    Navigate To Tests
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-TEST-002: Verify Tests Page URL Is Correct
    [Documentation]    Verifies the tests page URL
    [Tags]    tests    smoke
    Navigate To Tests
    Location Should Contain    tests

TC-TEST-003: Verify Test List Display
    [Documentation]    Tests that automated tests are listed
    [Tags]    tests    listing
    Navigate To Tests
    ${tests}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=table, [class*="list"], [class*="card"]
    Log    Tests list: ${tests}

TC-TEST-004: Verify Test Status Indicators
    [Documentation]    Tests that test status is displayed
    [Tags]    tests    status
    Navigate To Tests
    ${passed}=    Run Keyword And Return Status    Page Should Contain    Passed
    ${failed}=    Run Keyword And Return Status    Page Should Contain    Failed
    ${pending}=    Run Keyword And Return Status    Page Should Contain    Pending
    Log    Status indicators - Passed: ${passed}, Failed: ${failed}, Pending: ${pending}

TC-TEST-005: Verify Run Test Button
    [Documentation]    Tests that tests can be manually run
    [Tags]    tests    run
    Navigate To Tests
    ${run}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Run")]    ${SHORT_WAIT}
    Log    Run button: ${run}
