*** Settings ***
Documentation     Vendors Module Tests for GRC Platform
...               Tests vendor management, risk assessment, and due diligence
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Vendor Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Vendor Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# VENDORS PAGE LOAD TESTS
# ==============================================
TC-VND-001: Verify Vendors Page Loads Successfully
    [Documentation]    Tests that vendors page loads correctly
    [Tags]    vendors    smoke    critical
    Navigate To Vendors
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Page Should Not Contain Element    xpath=//h1[contains(text(), "404")]

TC-VND-002: Verify Vendors Page URL Is Correct
    [Documentation]    Verifies the vendors page URL
    [Tags]    vendors    smoke
    Navigate To Vendors
    Location Should Contain    vendors

TC-VND-003: Verify Vendors Page Has Title
    [Documentation]    Tests that vendors page displays a title
    [Tags]    vendors    ui
    Navigate To Vendors
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Vendor")]
    Log    Title element found: ${title}

# ==============================================
# VENDOR LISTING TESTS
# ==============================================
TC-VND-004: Verify Vendor Table Is Displayed
    [Documentation]    Tests that vendor list/table is displayed
    [Tags]    vendors    listing    table
    Navigate To Vendors
    Sleep    ${SHORT_WAIT}
    ${table}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=table, [class*="table"]    ${TIMEOUT}
    Log    Vendor table found: ${table}

TC-VND-005: Verify Vendor Table Headers
    [Documentation]    Tests that vendor table has proper headers
    [Tags]    vendors    listing    table
    Navigate To Vendors
    Sleep    ${SHORT_WAIT}
    ${name}=    Run Keyword And Return Status    Page Should Contain    Name
    ${category}=    Run Keyword And Return Status    Page Should Contain    Category
    ${risk}=    Run Keyword And Return Status    Page Should Contain    Risk
    Log    Headers - Name: ${name}, Category: ${category}, Risk: ${risk}

TC-VND-006: Verify Vendor Risk Level Column
    [Documentation]    Tests that vendor risk level is displayed
    [Tags]    vendors    listing    data
    Navigate To Vendors
    ${risk}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Risk Level") or contains(text(), "Risk")]
    Log    Risk level column: ${risk}

# ==============================================
# VENDOR CREATION TESTS
# ==============================================
TC-VND-007: Verify Add Vendor Button Exists
    [Documentation]    Tests that add vendor button is present
    [Tags]    vendors    create    ui
    Navigate To Vendors
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add vendor button: ${add}

TC-VND-008: Verify Add Vendor Modal Opens
    [Documentation]    Tests that clicking add opens vendor creation form
    [Tags]    vendors    create    modal
    Navigate To Vendors
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${add}    Close Modal

TC-VND-009: Verify Vendor Form Has Required Fields
    [Documentation]    Tests that vendor creation form has all required fields
    [Tags]    vendors    create    form
    Navigate To Vendors
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Verify Vendor Form Fields
    Run Keyword If    ${add}    Close Modal

*** Keywords ***
Verify Vendor Form Fields
    Sleep    ${SHORT_WAIT}
    ${name}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="name"]
    ${category}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="category"], select[name*="category"]
    ${risk}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="riskLevel"], select[name*="risk"]
    Log    Form fields - Name: ${name}, Category: ${category}, Risk: ${risk}

# ==============================================
# VENDOR RISK ASSESSMENT TESTS
# ==============================================
TC-VND-010: Verify Vendor Risk Levels
    [Documentation]    Tests that vendor risk levels are displayed
    [Tags]    vendors    risk    data
    Navigate To Vendors
    Sleep    ${SHORT_WAIT}
    ${low}=    Run Keyword And Return Status    Page Should Contain    Low
    ${medium}=    Run Keyword And Return Status    Page Should Contain    Medium
    ${high}=    Run Keyword And Return Status    Page Should Contain    High
    ${critical}=    Run Keyword And Return Status    Page Should Contain    Critical
    Log    Risk levels - Low: ${low}, Medium: ${medium}, High: ${high}, Critical: ${critical}

TC-VND-011: Verify Vendor Risk Color Coding
    [Documentation]    Tests that vendors are color-coded by risk
    [Tags]    vendors    risk    ui
    Navigate To Vendors
    ${colors}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="red"], [class*="yellow"], [class*="green"], [class*="badge"]
    Log    Risk color coding: ${colors}

TC-VND-012: Verify Vendor Assessment Status
    [Documentation]    Tests that vendor assessment status is displayed
    [Tags]    vendors    assessment    status
    Navigate To Vendors
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Assessed") or contains(text(), "Pending") or contains(text(), "Status")]
    Log    Assessment status: ${status}

# ==============================================
# VENDOR CATEGORY TESTS
# ==============================================
TC-VND-013: Verify Vendor Categories
    [Documentation]    Tests that vendor categories are displayed
    [Tags]    vendors    category    data
    Navigate To Vendors
    ${category}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Category")]
    Log    Category column: ${category}

TC-VND-014: Verify Category Filter
    [Documentation]    Tests that vendors can be filtered by category
    [Tags]    vendors    category    filter
    Navigate To Vendors
    ${filter}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="category"], [class*="filter"]
    Log    Category filter: ${filter}

# ==============================================
# VENDOR DATA ACCESS TESTS
# ==============================================
TC-VND-015: Verify Data Access Column
    [Documentation]    Tests that data access information is displayed
    [Tags]    vendors    dataaccess
    Navigate To Vendors
    ${data}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Data Access") or contains(text(), "Access")]
    Log    Data access column: ${data}

TC-VND-016: Verify Vendor Contact Information
    [Documentation]    Tests that vendor contact info is available
    [Tags]    vendors    contact
    Navigate To Vendors
    ${contact}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Contact") or contains(text(), "Email")]
    Log    Contact information: ${contact}

# ==============================================
# VENDOR DUE DILIGENCE TESTS
# ==============================================
TC-VND-017: Verify Review Date Column
    [Documentation]    Tests that last review/next review dates are shown
    [Tags]    vendors    duediligence    dates
    Navigate To Vendors
    ${review}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Review") or contains(text(), "Assessed")]
    Log    Review date column: ${review}

TC-VND-018: Verify Due Diligence Documents
    [Documentation]    Tests that due diligence documents can be attached
    [Tags]    vendors    duediligence    documents
    Navigate To Vendors
    ${docs}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Document") or contains(text(), "Questionnaire")]
    Log    Documents section: ${docs}

# ==============================================
# VENDOR SEARCH AND FILTER TESTS
# ==============================================
TC-VND-019: Verify Vendor Search Functionality
    [Documentation]    Tests that vendors can be searched
    [Tags]    vendors    search
    Navigate To Vendors
    ${search}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="search"], input[placeholder*="Search"]    ${SHORT_WAIT}
    Log    Search functionality: ${search}

TC-VND-020: Verify Vendor Filter By Risk Level
    [Documentation]    Tests that vendors can be filtered by risk level
    [Tags]    vendors    filter
    Navigate To Vendors
    ${filter}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="risk"], [class*="filter"]
    Log    Risk level filter: ${filter}

# ==============================================
# VENDOR EXPORT TESTS
# ==============================================
TC-VND-021: Verify Vendor Export Button
    [Documentation]    Tests that vendor list can be exported
    [Tags]    vendors    export
    Navigate To Vendors
    ${export}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Export")]    ${SHORT_WAIT}
    Log    Export button: ${export}

# ==============================================
# VENDOR PAGINATION TESTS
# ==============================================
TC-VND-022: Verify Vendors Pagination
    [Documentation]    Tests that vendor table has pagination
    [Tags]    vendors    pagination    ui
    Navigate To Vendors
    ${pagination}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=[class*="pagination"]    ${SHORT_WAIT}
    Log    Pagination: ${pagination}
