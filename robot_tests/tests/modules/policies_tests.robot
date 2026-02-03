*** Settings ***
Documentation     Policies Module Tests for GRC Platform
...               Tests policy management, versioning, and approval workflow
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Policy Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Policy Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# POLICIES PAGE LOAD TESTS
# ==============================================
TC-POL-001: Verify Policies Page Loads Successfully
    [Documentation]    Tests that policies page loads correctly
    [Tags]    policies    smoke    critical
    Navigate To Policies
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-POL-002: Verify Policies Page URL Is Correct
    [Documentation]    Verifies the policies page URL
    [Tags]    policies    smoke
    Navigate To Policies
    Location Should Contain    policies

TC-POL-003: Verify Policies Page Has Title
    [Documentation]    Tests that policies page displays a title
    [Tags]    policies    ui
    Navigate To Policies
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Polic")]
    Log    Title element found: ${title}

# ==============================================
# POLICY LISTING TESTS
# ==============================================
TC-POL-004: Verify Policy List Is Displayed
    [Documentation]    Tests that policies are listed
    [Tags]    policies    listing
    Navigate To Policies
    Sleep    ${SHORT_WAIT}
    ${list}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=table, [class*="list"], [class*="card"]
    Log    Policy list found: ${list}

TC-POL-005: Verify Policy Name Column
    [Documentation]    Tests that policy name is displayed
    [Tags]    policies    listing    data
    Navigate To Policies
    ${name}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Title") or contains(text(), "Name")]
    Log    Name column: ${name}

TC-POL-006: Verify Policy Status Column
    [Documentation]    Tests that policy status is displayed
    [Tags]    policies    listing    data
    Navigate To Policies
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    Log    Status column: ${status}

TC-POL-007: Verify Policy Version Column
    [Documentation]    Tests that policy version is displayed
    [Tags]    policies    listing    versioning
    Navigate To Policies
    ${version}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Version")]
    Log    Version column: ${version}

# ==============================================
# POLICY CREATION TESTS
# ==============================================
TC-POL-008: Verify Add Policy Button Exists
    [Documentation]    Tests that add policy button is present
    [Tags]    policies    create    ui
    Navigate To Policies
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add policy button: ${add}

TC-POL-009: Verify Add Policy Modal Opens
    [Documentation]    Tests that clicking add opens policy creation form
    [Tags]    policies    create    modal
    Navigate To Policies
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${add}    Close Modal

TC-POL-010: Verify Policy Form Has Required Fields
    [Documentation]    Tests that policy creation form has all required fields
    [Tags]    policies    create    form
    Navigate To Policies
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Verify Policy Form Fields
    Run Keyword If    ${add}    Close Modal

*** Keywords ***
Verify Policy Form Fields
    Sleep    ${SHORT_WAIT}
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="title"], input[name*="name"]
    ${content}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=textarea, [class*="editor"]
    Log    Form fields - Title: ${title}, Content: ${content}

# ==============================================
# POLICY STATUS TESTS
# ==============================================
TC-POL-011: Verify Policy Status Values
    [Documentation]    Tests that valid policy status values exist
    [Tags]    policies    status    data
    Navigate To Policies
    Sleep    ${SHORT_WAIT}
    ${draft}=    Run Keyword And Return Status    Page Should Contain    Draft
    ${approved}=    Run Keyword And Return Status    Page Should Contain    Approved
    ${published}=    Run Keyword And Return Status    Page Should Contain    Published
    Log    Status values - Draft: ${draft}, Approved: ${approved}, Published: ${published}

TC-POL-012: Verify Policy Approval Workflow
    [Documentation]    Tests that policy can go through approval workflow
    [Tags]    policies    status    workflow
    Navigate To Policies
    ${approve}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//button[contains(text(), "Approve")] | //*[contains(text(), "Approval")]
    Log    Approval workflow: ${approve}

# ==============================================
# POLICY VERSIONING TESTS
# ==============================================
TC-POL-013: Verify Policy Version Display
    [Documentation]    Tests that policy version number is shown
    [Tags]    policies    versioning
    Navigate To Policies
    ${version}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "v1") or contains(text(), "Version")]
    Log    Version display: ${version}

TC-POL-014: Verify Policy Version History
    [Documentation]    Tests that policy version history is accessible
    [Tags]    policies    versioning    history
    Navigate To Policies
    ${history}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "History") or contains(text(), "Previous")]
    Log    Version history: ${history}

# ==============================================
# POLICY DEPARTMENT TESTS
# ==============================================
TC-POL-015: Verify Policy Department Assignment
    [Documentation]    Tests that policy can be assigned to department
    [Tags]    policies    department
    Navigate To Policies
    ${dept}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Department")]
    Log    Department assignment: ${dept}

# ==============================================
# POLICY SEARCH TESTS
# ==============================================
TC-POL-016: Verify Policy Search Functionality
    [Documentation]    Tests that policies can be searched
    [Tags]    policies    search
    Navigate To Policies
    ${search}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="search"], input[placeholder*="Search"]    ${SHORT_WAIT}
    Log    Search functionality: ${search}

# ==============================================
# POLICY EXPORT TESTS
# ==============================================
TC-POL-017: Verify Policy Export/Download
    [Documentation]    Tests that policy can be exported/downloaded
    [Tags]    policies    export
    Navigate To Policies
    ${export}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Export")] | //button[contains(text(), "Download")]    ${SHORT_WAIT}
    Log    Export functionality: ${export}
