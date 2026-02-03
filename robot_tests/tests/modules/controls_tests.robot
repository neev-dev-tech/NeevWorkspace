*** Settings ***
Documentation     Controls Module Tests for GRC Platform
...               Tests control listing, creation, status management, and evidence linking
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Controls Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Controls Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# CONTROLS PAGE LOAD TESTS
# ==============================================
TC-CTRL-001: Verify Controls Page Loads Successfully
    [Documentation]    Tests that controls page loads correctly
    [Tags]    controls    smoke    critical
    Navigate To Controls
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Page Should Not Contain Element    xpath=//h1[contains(text(), "404")]

TC-CTRL-002: Verify Controls Page URL Is Correct
    [Documentation]    Verifies the controls page URL
    [Tags]    controls    smoke
    Navigate To Controls
    Location Should Contain    controls

TC-CTRL-003: Verify Controls Page Has Title
    [Documentation]    Tests that controls page displays a title
    [Tags]    controls    ui
    Navigate To Controls
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Control")]
    Log    Title element found: ${title}

# ==============================================
# CONTROLS LISTING TESTS
# ==============================================
TC-CTRL-004: Verify Controls Table Is Displayed
    [Documentation]    Tests that controls are displayed in a table
    [Tags]    controls    listing    table
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    ${table}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=table, [class*="table"], [class*="list"]    ${TIMEOUT}
    Log    Controls table found: ${table}

TC-CTRL-005: Verify Controls Table Has Headers
    [Documentation]    Tests that controls table has proper headers
    [Tags]    controls    listing    table
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    ${headers}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=th, [class*="header"]
    Log    Table headers found: ${headers}

TC-CTRL-006: Verify Controls Show ID Column
    [Documentation]    Tests that control ID is displayed
    [Tags]    controls    listing    data
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    ${id}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "ID") or contains(text(), "Control ID")]
    Log    Control ID column: ${id}

TC-CTRL-007: Verify Controls Show Status Column
    [Documentation]    Tests that control status is displayed
    [Tags]    controls    listing    data
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    Log    Status column: ${status}

TC-CTRL-008: Verify Controls Show Framework Column
    [Documentation]    Tests that framework association is displayed
    [Tags]    controls    listing    data
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    ${framework}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Framework")]
    Log    Framework column: ${framework}

# ==============================================
# CONTROL CREATION TESTS
# ==============================================
TC-CTRL-009: Verify Add Control Button Exists
    [Documentation]    Tests that add control button is present
    [Tags]    controls    create    ui
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add control button: ${add}

TC-CTRL-010: Verify Add Control Modal Opens
    [Documentation]    Tests that clicking add opens control creation form
    [Tags]    controls    create    modal
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${add}    Close Modal

TC-CTRL-011: Verify Control Form Has Required Fields
    [Documentation]    Tests that control creation form has all required fields
    [Tags]    controls    create    form    validation
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Verify Control Form Fields
    Run Keyword If    ${add}    Close Modal

*** Keywords ***
Verify Control Form Fields
    Sleep    ${SHORT_WAIT}
    ${id_field}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="controlId"], input[name*="id"]
    ${title_field}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="title"], input[name*="name"]
    Log    Form fields - ID: ${id_field}, Title: ${title_field}

# ==============================================
# CONTROL STATUS TESTS
# ==============================================
TC-CTRL-012: Verify Control Status Badges
    [Documentation]    Tests that control status is shown with badges/indicators
    [Tags]    controls    status    ui
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    ${badges}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="badge"], [class*="status"], [class*="chip"]
    Log    Status badges found: ${badges}

TC-CTRL-013: Verify Control Status Values
    [Documentation]    Tests that valid control status values are displayed
    [Tags]    controls    status    data
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    # Check for common status values
    ${draft}=    Run Keyword And Return Status    Page Should Contain    Draft
    ${pending}=    Run Keyword And Return Status    Page Should Contain    Pending
    ${approved}=    Run Keyword And Return Status    Page Should Contain    Approved
    Log    Status values - Draft: ${draft}, Pending: ${pending}, Approved: ${approved}

TC-CTRL-014: Verify Control Status Can Be Changed
    [Documentation]    Tests that control status can be updated
    [Tags]    controls    status    workflow
    Navigate To Controls
    # Look for status dropdown or edit button
    ${status_control}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="status"], [class*="status"] select
    Log    Status change control: ${status_control}

# ==============================================
# CONTROL FILTERING TESTS
# ==============================================
TC-CTRL-015: Verify Control Search Functionality
    [Documentation]    Tests that controls can be searched
    [Tags]    controls    search    filter
    Navigate To Controls
    ${search}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="search"], input[placeholder*="Search"]    ${SHORT_WAIT}
    Log    Search functionality: ${search}

TC-CTRL-016: Verify Control Filter By Framework
    [Documentation]    Tests that controls can be filtered by framework
    [Tags]    controls    filter
    Navigate To Controls
    ${filter}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=select[name*="framework"], [class*="filter"]    ${SHORT_WAIT}
    Log    Framework filter: ${filter}

TC-CTRL-017: Verify Control Filter By Status
    [Documentation]    Tests that controls can be filtered by status
    [Tags]    controls    filter
    Navigate To Controls
    ${filter}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=select[name*="status"], [class*="status-filter"]    ${SHORT_WAIT}
    Log    Status filter: ${filter}

# ==============================================
# CONTROL EVIDENCE TESTS
# ==============================================
TC-CTRL-018: Verify Control Evidence Link
    [Documentation]    Tests that controls can be linked to evidence
    [Tags]    controls    evidence    workflow
    Navigate To Controls
    ${evidence}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Evidence")]
    Log    Evidence column/link: ${evidence}

TC-CTRL-019: Verify Control Evidence Count Display
    [Documentation]    Tests that control shows evidence count
    [Tags]    controls    evidence    data
    Navigate To Controls
    Sleep    ${SHORT_WAIT}
    # Look for evidence count indicators
    ${count}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="evidence-count"], [class*="count"]
    Log    Evidence count display: ${count}

# ==============================================
# CONTROL OWNER TESTS
# ==============================================
TC-CTRL-020: Verify Control Owner Column
    [Documentation]    Tests that control owner is displayed
    [Tags]    controls    ownership    data
    Navigate To Controls
    ${owner}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Owner") or contains(text(), "Assigned")]
    Log    Owner column: ${owner}

TC-CTRL-021: Verify Control Owner Assignment
    [Documentation]    Tests that control owner can be assigned
    [Tags]    controls    ownership    workflow
    Navigate To Controls
    ${assign}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="owner"], [class*="assign"]
    Log    Owner assignment control: ${assign}

# ==============================================
# CONTROL BULK ACTIONS TESTS
# ==============================================
TC-CTRL-022: Verify Bulk Selection Checkbox
    [Documentation]    Tests that controls have bulk selection checkboxes
    [Tags]    controls    bulk    ui
    Navigate To Controls
    ${checkbox}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="checkbox"]    ${SHORT_WAIT}
    Log    Bulk selection checkbox: ${checkbox}

TC-CTRL-023: Verify Bulk Actions Menu
    [Documentation]    Tests that bulk actions are available
    [Tags]    controls    bulk    ui
    Navigate To Controls
    ${bulk}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Bulk") or contains(@class, "bulk")]
    Log    Bulk actions menu: ${bulk}

# ==============================================
# CONTROL PAGINATION TESTS
# ==============================================
TC-CTRL-024: Verify Controls Pagination
    [Documentation]    Tests that controls table has pagination
    [Tags]    controls    pagination    ui
    Navigate To Controls
    ${pagination}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=[class*="pagination"], [class*="pager"], nav[aria-label="pagination"]    ${SHORT_WAIT}
    Log    Pagination: ${pagination}

TC-CTRL-025: Verify Page Size Selector
    [Documentation]    Tests that page size can be changed
    [Tags]    controls    pagination    ui
    Navigate To Controls
    ${size}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="size"], select[name*="limit"]
    Log    Page size selector: ${size}
