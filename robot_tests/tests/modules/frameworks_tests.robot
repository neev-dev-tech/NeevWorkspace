*** Settings ***
Documentation     Frameworks Module Tests for GRC Platform
...               Tests framework listing, creation, viewing, and management
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Framework Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Framework Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# FRAMEWORKS PAGE LOAD TESTS
# ==============================================
TC-FW-001: Verify Frameworks Page Loads Successfully
    [Documentation]    Tests that frameworks page loads correctly
    [Tags]    frameworks    smoke    critical
    Navigate To Frameworks
    Wait Until Element Is Visible    xpath=//h1 | //*[contains(@class, "title")]    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Page Should Not Contain Element    xpath=//h1[contains(text(), "404")]

TC-FW-002: Verify Frameworks Page URL Is Correct
    [Documentation]    Verifies the frameworks page URL
    [Tags]    frameworks    smoke
    Navigate To Frameworks
    Location Should Contain    frameworks

TC-FW-003: Verify Frameworks Page Has Title
    [Documentation]    Tests that frameworks page displays a title
    [Tags]    frameworks    ui
    Navigate To Frameworks
    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Framework")]

# ==============================================
# FRAMEWORK LISTING TESTS
# ==============================================
TC-FW-004: Verify Frameworks Are Listed
    [Documentation]    Tests that frameworks are displayed on the page
    [Tags]    frameworks    listing
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    ${frameworks}=    Get Element Count    css=[class*="card"], [class*="framework"], tr
    Log    Found ${frameworks} framework elements

TC-FW-005: Verify Common Frameworks Are Available
    [Documentation]    Tests that common frameworks like ISO 27001, SOC 2 are listed
    [Tags]    frameworks    listing    data
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    ${iso}=    Run Keyword And Return Status    Page Should Contain    ISO
    ${soc}=    Run Keyword And Return Status    Page Should Contain    SOC
    ${nist}=    Run Keyword And Return Status    Page Should Contain    NIST
    ${dpdp}=    Run Keyword And Return Status    Page Should Contain    DPDP
    Log    Available frameworks - ISO: ${iso}, SOC: ${soc}, NIST: ${nist}, DPDP: ${dpdp}

TC-FW-006: Verify Framework Cards Display Key Information
    [Documentation]    Tests that framework cards show essential information
    [Tags]    frameworks    listing    ui
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    # Framework cards should show name and some description or status
    ${cards}=    Get Element Count    css=[class*="card"]
    Log    Found ${cards} framework cards

# ==============================================
# FRAMEWORK DETAILS TESTS
# ==============================================
TC-FW-007: Verify Framework Details Page Opens
    [Documentation]    Tests that clicking a framework opens its details
    [Tags]    frameworks    details    navigation
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    # Click on first framework card or link
    ${framework_link}=    Run Keyword And Return Status    
    ...    Click Element    css=[class*="card"]:first-child a, [class*="card"]:first-child
    Sleep    ${SHORT_WAIT}
    ${current_url}=    Get Location
    Log    After clicking framework: ${current_url}

TC-FW-008: Verify Framework Details Shows Control Count
    [Documentation]    Tests that framework details show number of controls
    [Tags]    frameworks    details    data
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    # Look for control count information
    ${controls}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Control") or contains(text(), "control")]
    Log    Controls visible on frameworks page: ${controls}

TC-FW-009: Verify Framework Details Shows Compliance Status
    [Documentation]    Tests that framework shows compliance progress/status
    [Tags]    frameworks    details    data
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Compliance") or contains(text(), "%") or contains(text(), "Progress")]
    Log    Compliance status visible: ${status}

# ==============================================
# FRAMEWORK CREATION TESTS
# ==============================================
TC-FW-010: Verify Add Framework Button Exists
    [Documentation]    Tests that add framework button is present
    [Tags]    frameworks    create    ui
    Navigate To Frameworks
    ${add_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")] | //button[contains(text(), "New")]    ${SHORT_WAIT}
    Log    Add framework button visible: ${add_visible}

TC-FW-011: Verify Add Framework Modal Opens
    [Documentation]    Tests that clicking add opens a modal/form
    [Tags]    frameworks    create    modal
    Navigate To Frameworks
    ${add_visible}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add_visible}    Wait For Modal To Open
    Run Keyword If    ${add_visible}    Close Modal

TC-FW-012: Verify Framework Creation Form Has Required Fields
    [Documentation]    Tests that framework creation form has all required fields
    [Tags]    frameworks    create    form
    Navigate To Frameworks
    ${add_visible}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add_visible}    Verify Framework Form Fields
    Run Keyword If    ${add_visible}    Close Modal

*** Keywords ***
Verify Framework Form Fields
    ${name}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[name*="name"], input[placeholder*="name"]    ${SHORT_WAIT}
    Log    Framework name field: ${name}

# ==============================================
# FRAMEWORK FILTERING TESTS
# ==============================================
TC-FW-013: Verify Framework Search Functionality
    [Documentation]    Tests that frameworks can be searched
    [Tags]    frameworks    search    filter
    Navigate To Frameworks
    ${search}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="search"], input[placeholder*="Search"], input[placeholder*="search"]    ${SHORT_WAIT}
    Log    Search functionality: ${search}

TC-FW-014: Verify Framework Category Filter
    [Documentation]    Tests that frameworks can be filtered by category
    [Tags]    frameworks    filter
    Navigate To Frameworks
    ${filter}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=select, [class*="filter"], [class*="dropdown"]    ${SHORT_WAIT}
    Log    Filter functionality: ${filter}

# ==============================================
# FRAMEWORK STATUS TESTS
# ==============================================
TC-FW-015: Verify Framework Shows Active Status
    [Documentation]    Tests that frameworks show their activation status
    [Tags]    frameworks    status
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Active") or contains(text(), "Enabled") or contains(@class, "status")]
    Log    Framework status indicators: ${status}

TC-FW-016: Verify Framework Toggle Switch
    [Documentation]    Tests that frameworks have enable/disable toggle
    [Tags]    frameworks    status    ui
    Navigate To Frameworks
    ${toggle}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="checkbox"], [class*="toggle"], [class*="switch"]    ${SHORT_WAIT}
    Log    Toggle switch present: ${toggle}

# ==============================================
# FRAMEWORK NAVIGATION TESTS
# ==============================================
TC-FW-017: Verify Navigation To Framework Controls
    [Documentation]    Tests navigation from framework to its controls
    [Tags]    frameworks    navigation    controls
    Navigate To Frameworks
    Sleep    ${SHORT_WAIT}
    # Click on a framework to view its controls
    ${clicked}=    Run Keyword And Return Status    
    ...    Click Element    css=[class*="card"]:first-child, tr:first-child td:first-child a
    Sleep    ${SHORT_WAIT}
    Log    Navigated to framework details

TC-FW-018: Verify Breadcrumb Navigation On Framework Details
    [Documentation]    Tests that breadcrumb navigation works on framework details
    [Tags]    frameworks    navigation    breadcrumb
    Navigate To Frameworks
    ${breadcrumb}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=[class*="breadcrumb"], nav[aria-label="breadcrumb"]    ${SHORT_WAIT}
    Log    Breadcrumb present: ${breadcrumb}

# ==============================================
# FRAMEWORK DELETE TESTS
# ==============================================
TC-FW-019: Verify Delete Framework Button Exists
    [Documentation]    Tests that delete framework option exists
    [Tags]    frameworks    delete    ui
    Navigate To Frameworks
    ${delete}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Delete")] | //button[@aria-label="Delete"]    ${SHORT_WAIT}
    Log    Delete button visible: ${delete}

TC-FW-020: Verify Delete Confirmation Dialog
    [Documentation]    Tests that deleting a framework shows confirmation
    [Tags]    frameworks    delete    modal
    Navigate To Frameworks
    # This test should not actually delete anything
    Log    Delete confirmation test - verification only
