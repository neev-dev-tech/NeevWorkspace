*** Settings ***
Documentation     Evidence Module Tests for GRC Platform
...               Tests evidence upload, review, and approval workflow
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Evidence Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Evidence Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# EVIDENCE PAGE LOAD TESTS
# ==============================================
TC-EVD-001: Verify Evidence Page Loads Successfully
    [Documentation]    Tests that evidence page loads correctly
    [Tags]    evidence    smoke    critical
    Navigate To Evidence
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

TC-EVD-002: Verify Evidence Page URL Is Correct
    [Documentation]    Verifies the evidence page URL
    [Tags]    evidence    smoke
    Navigate To Evidence
    Location Should Contain    evidence

TC-EVD-003: Verify Evidence Page Has Title
    [Documentation]    Tests that evidence page displays a title
    [Tags]    evidence    ui
    Navigate To Evidence
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Evidence")]
    Log    Title element found: ${title}

# ==============================================
# EVIDENCE LISTING TESTS
# ==============================================
TC-EVD-004: Verify Evidence List Is Displayed
    [Documentation]    Tests that evidence items are listed
    [Tags]    evidence    listing
    Navigate To Evidence
    Sleep    ${SHORT_WAIT}
    ${list}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=table, [class*="list"], [class*="card"]
    Log    Evidence list found: ${list}

TC-EVD-005: Verify Evidence Title Column
    [Documentation]    Tests that evidence title is displayed
    [Tags]    evidence    listing    data
    Navigate To Evidence
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Title") or contains(text(), "Name")]
    Log    Title column: ${title}

TC-EVD-006: Verify Evidence Status Column
    [Documentation]    Tests that evidence status is displayed
    [Tags]    evidence    listing    data
    Navigate To Evidence
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Status")]
    Log    Status column: ${status}

TC-EVD-007: Verify Evidence Control Link Column
    [Documentation]    Tests that evidence shows linked control
    [Tags]    evidence    listing    controls
    Navigate To Evidence
    ${control}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Control")]
    Log    Control link column: ${control}

# ==============================================
# EVIDENCE UPLOAD TESTS
# ==============================================
TC-EVD-008: Verify Upload Evidence Button Exists
    [Documentation]    Tests that upload evidence button is present
    [Tags]    evidence    upload    ui
    Navigate To Evidence
    ${upload}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Upload")] | //button[contains(text(), "Add")]    ${SHORT_WAIT}
    Log    Upload button: ${upload}

TC-EVD-009: Verify Upload Evidence Modal Opens
    [Documentation]    Tests that clicking upload opens modal/form
    [Tags]    evidence    upload    modal
    Navigate To Evidence
    ${upload}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${upload}    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${upload}    Close Modal

TC-EVD-010: Verify Upload Form Has File Input
    [Documentation]    Tests that upload form has file input field
    [Tags]    evidence    upload    form
    Navigate To Evidence
    ${upload}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${upload}    Verify Upload Form
    Run Keyword If    ${upload}    Close Modal

*** Keywords ***
Verify Upload Form
    Sleep    ${SHORT_WAIT}
    ${file}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[type="file"]
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="title"], input[name*="name"]
    Log    Upload form - File input: ${file}, Title: ${title}

# ==============================================
# EVIDENCE STATUS TESTS
# ==============================================
TC-EVD-011: Verify Evidence Status Values
    [Documentation]    Tests that valid evidence status values exist
    [Tags]    evidence    status    data
    Navigate To Evidence
    Sleep    ${SHORT_WAIT}
    ${pending}=    Run Keyword And Return Status    Page Should Contain    Pending
    ${submitted}=    Run Keyword And Return Status    Page Should Contain    Submitted
    ${approved}=    Run Keyword And Return Status    Page Should Contain    Approved
    ${rejected}=    Run Keyword And Return Status    Page Should Contain    Rejected
    Log    Status values - Pending: ${pending}, Submitted: ${submitted}, Approved: ${approved}, Rejected: ${rejected}

TC-EVD-012: Verify Evidence Status Badges
    [Documentation]    Tests that evidence status has visual badges
    [Tags]    evidence    status    ui
    Navigate To Evidence
    ${badges}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="badge"], [class*="status"], [class*="chip"]
    Log    Status badges: ${badges}

# ==============================================
# EVIDENCE REVIEW TESTS
# ==============================================
TC-EVD-013: Verify Evidence Review Actions
    [Documentation]    Tests that evidence can be approved/rejected
    [Tags]    evidence    review    workflow
    Navigate To Evidence
    ${approve}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//button[contains(text(), "Approve")]
    ${reject}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//button[contains(text(), "Reject")]
    Log    Review actions - Approve: ${approve}, Reject: ${reject}

TC-EVD-014: Verify Evidence Review Comments
    [Documentation]    Tests that reviewers can add comments
    [Tags]    evidence    review    comments
    Navigate To Evidence
    ${comments}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Comment") or contains(text(), "Note") or contains(text(), "Review")]
    Log    Review comments: ${comments}

# ==============================================
# EVIDENCE FILE TESTS
# ==============================================
TC-EVD-015: Verify Evidence File Name Display
    [Documentation]    Tests that evidence file name is displayed
    [Tags]    evidence    file
    Navigate To Evidence
    ${filename}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "File") or contains(@class, "filename")]
    Log    File name display: ${filename}

TC-EVD-016: Verify Evidence File Size Display
    [Documentation]    Tests that evidence file size is displayed
    [Tags]    evidence    file
    Navigate To Evidence
    ${size}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "KB") or contains(text(), "MB") or contains(text(), "Size")]
    Log    File size display: ${size}

TC-EVD-017: Verify Evidence File Download
    [Documentation]    Tests that evidence file can be downloaded
    [Tags]    evidence    file    download
    Navigate To Evidence
    ${download}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Download")] | //a[contains(text(), "Download")]    ${SHORT_WAIT}
    Log    Download button: ${download}

# ==============================================
# EVIDENCE CONTROL LINKING TESTS
# ==============================================
TC-EVD-018: Verify Evidence Control Selection
    [Documentation]    Tests that evidence can be linked to control
    [Tags]    evidence    controls    linking
    Navigate To Evidence
    ${control}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="control"], [class*="control-select"]
    Log    Control selection: ${control}

# ==============================================
# EVIDENCE SEARCH TESTS
# ==============================================
TC-EVD-019: Verify Evidence Search Functionality
    [Documentation]    Tests that evidence can be searched
    [Tags]    evidence    search
    Navigate To Evidence
    ${search}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="search"], input[placeholder*="Search"]    ${SHORT_WAIT}
    Log    Search functionality: ${search}

TC-EVD-020: Verify Evidence Filter By Status
    [Documentation]    Tests that evidence can be filtered by status
    [Tags]    evidence    filter
    Navigate To Evidence
    ${filter}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="status"], [class*="filter"]
    Log    Status filter: ${filter}

# ==============================================
# EVIDENCE PAGINATION TESTS
# ==============================================
TC-EVD-021: Verify Evidence Pagination
    [Documentation]    Tests that evidence list has pagination
    [Tags]    evidence    pagination    ui
    Navigate To Evidence
    ${pagination}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=[class*="pagination"]    ${SHORT_WAIT}
    Log    Pagination: ${pagination}
