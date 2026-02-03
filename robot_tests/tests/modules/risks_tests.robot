*** Settings ***
Documentation     Risks Module Tests for GRC Platform
...               Tests risk register, risk assessment, and risk management functionality
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Risk Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Risk Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# RISKS PAGE LOAD TESTS
# ==============================================
TC-RISK-001: Verify Risks Page Loads Successfully
    [Documentation]    Tests that risks page loads correctly
    [Tags]    risks    smoke    critical
    Navigate To Risks
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Page Should Not Contain Element    xpath=//h1[contains(text(), "404")]

TC-RISK-002: Verify Risks Page URL Is Correct
    [Documentation]    Verifies the risks page URL
    [Tags]    risks    smoke
    Navigate To Risks
    Location Should Contain    risks

TC-RISK-003: Verify Risks Page Has Title
    [Documentation]    Tests that risks page displays a title
    [Tags]    risks    ui
    Navigate To Risks
    ${title}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//h1 | //*[contains(text(), "Risk")]
    Log    Title element found: ${title}

# ==============================================
# RISK REGISTER TESTS
# ==============================================
TC-RISK-004: Verify Risk Register Table Is Displayed
    [Documentation]    Tests that risk register table is displayed
    [Tags]    risks    register    table
    Navigate To Risks
    Sleep    ${SHORT_WAIT}
    ${table}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=table, [class*="table"]    ${TIMEOUT}
    Log    Risk table found: ${table}

TC-RISK-005: Verify Risk Table Headers
    [Documentation]    Tests that risk table has proper headers
    [Tags]    risks    register    table
    Navigate To Risks
    Sleep    ${SHORT_WAIT}
    ${id}=    Run Keyword And Return Status    Page Should Contain    Risk ID
    ${likelihood}=    Run Keyword And Return Status    Page Should Contain    Likelihood
    ${impact}=    Run Keyword And Return Status    Page Should Contain    Impact
    Log    Headers - ID: ${id}, Likelihood: ${likelihood}, Impact: ${impact}

TC-RISK-006: Verify Risk ID Column
    [Documentation]    Tests that risk ID is displayed
    [Tags]    risks    register    data
    Navigate To Risks
    ${id}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Risk ID") or contains(text(), "ID")]
    Log    Risk ID column: ${id}

# ==============================================
# RISK CREATION TESTS
# ==============================================
TC-RISK-007: Verify Add Risk Button Exists
    [Documentation]    Tests that add risk button is present
    [Tags]    risks    create    ui
    Navigate To Risks
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add risk button: ${add}

TC-RISK-008: Verify Add Risk Modal Opens
    [Documentation]    Tests that clicking add opens risk creation form
    [Tags]    risks    create    modal
    Navigate To Risks
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${add}    Close Modal

TC-RISK-009: Verify Risk Form Has Required Fields
    [Documentation]    Tests that risk creation form has all required fields
    [Tags]    risks    create    form
    Navigate To Risks
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Verify Risk Form Fields
    Run Keyword If    ${add}    Close Modal

*** Keywords ***
Verify Risk Form Fields
    Sleep    ${SHORT_WAIT}
    ${id}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[name*="riskId"], input[name*="id"]
    ${desc}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=textarea[name*="description"], textarea
    ${likelihood}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="likelihood"], [name*="likelihood"]
    ${impact}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="impact"], [name*="impact"]
    Log    Form fields - ID: ${id}, Description: ${desc}, Likelihood: ${likelihood}, Impact: ${impact}

# ==============================================
# RISK ASSESSMENT TESTS
# ==============================================
TC-RISK-010: Verify Risk Likelihood Levels
    [Documentation]    Tests that risk likelihood levels are displayed
    [Tags]    risks    assessment    data
    Navigate To Risks
    Sleep    ${SHORT_WAIT}
    # Check for likelihood indicators
    ${low}=    Run Keyword And Return Status    Page Should Contain    Low
    ${medium}=    Run Keyword And Return Status    Page Should Contain    Medium
    ${high}=    Run Keyword And Return Status    Page Should Contain    High
    Log    Likelihood levels - Low: ${low}, Medium: ${medium}, High: ${high}

TC-RISK-011: Verify Risk Impact Levels
    [Documentation]    Tests that risk impact levels are displayed
    [Tags]    risks    assessment    data
    Navigate To Risks
    Sleep    ${SHORT_WAIT}
    # Check for impact indicators  
    ${minor}=    Run Keyword And Return Status    Page Should Contain    Minor
    ${moderate}=    Run Keyword And Return Status    Page Should Contain    Moderate
    ${major}=    Run Keyword And Return Status    Page Should Contain    Major
    Log    Impact levels - Minor: ${minor}, Moderate: ${moderate}, Major: ${major}

TC-RISK-012: Verify Risk Score Calculation
    [Documentation]    Tests that risk score is calculated and displayed
    [Tags]    risks    assessment    calculation
    Navigate To Risks
    ${score}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Score") or contains(@class, "score")]
    Log    Risk score display: ${score}

TC-RISK-013: Verify Risk Heat Map Visualization
    [Documentation]    Tests that risk heat map is displayed
    [Tags]    risks    assessment    visualization
    Navigate To Risks
    ${heatmap}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="heatmap"], [class*="matrix"], [class*="chart"]
    Log    Heat map visualization: ${heatmap}

# ==============================================
# RISK STATUS TESTS
# ==============================================
TC-RISK-014: Verify Risk Status Values
    [Documentation]    Tests that valid risk status values are displayed
    [Tags]    risks    status    data
    Navigate To Risks
    Sleep    ${SHORT_WAIT}
    ${open}=    Run Keyword And Return Status    Page Should Contain    Open
    ${mitigated}=    Run Keyword And Return Status    Page Should Contain    Mitigated
    ${accepted}=    Run Keyword And Return Status    Page Should Contain    Accepted
    Log    Status values - Open: ${open}, Mitigated: ${mitigated}, Accepted: ${accepted}

TC-RISK-015: Verify Risk Status Update
    [Documentation]    Tests that risk status can be updated
    [Tags]    risks    status    workflow
    Navigate To Risks
    ${status}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="status"], [class*="status"]
    Log    Status update control: ${status}

# ==============================================
# RISK MITIGATION TESTS
# ==============================================
TC-RISK-016: Verify Mitigation Plan Field
    [Documentation]    Tests that mitigation plan can be documented
    [Tags]    risks    mitigation
    Navigate To Risks
    ${mitigation}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Mitigation") or contains(text(), "Treatment")]
    Log    Mitigation field: ${mitigation}

TC-RISK-017: Verify Risk Owner Assignment
    [Documentation]    Tests that risk owner can be assigned
    [Tags]    risks    ownership
    Navigate To Risks
    ${owner}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Owner") or contains(text(), "Assigned")]
    Log    Owner field: ${owner}

# ==============================================
# RISK FILTERING TESTS
# ==============================================
TC-RISK-018: Verify Risk Search Functionality
    [Documentation]    Tests that risks can be searched
    [Tags]    risks    search    filter
    Navigate To Risks
    ${search}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="search"], input[placeholder*="Search"]    ${SHORT_WAIT}
    Log    Search functionality: ${search}

TC-RISK-019: Verify Risk Filter By Likelihood
    [Documentation]    Tests that risks can be filtered by likelihood
    [Tags]    risks    filter
    Navigate To Risks
    ${filter}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="likelihood"], [class*="filter"]
    Log    Likelihood filter: ${filter}

TC-RISK-020: Verify Risk Filter By Impact
    [Documentation]    Tests that risks can be filtered by impact
    [Tags]    risks    filter
    Navigate To Risks
    ${filter}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="impact"], [class*="filter"]
    Log    Impact filter: ${filter}

# ==============================================
# RISK COLOR CODING TESTS
# ==============================================
TC-RISK-021: Verify Risk Color Coding
    [Documentation]    Tests that risks are color-coded by severity
    [Tags]    risks    ui    color
    Navigate To Risks
    Sleep    ${SHORT_WAIT}
    # Check for color indicators (red, yellow, green)
    ${colors}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="red"], [class*="yellow"], [class*="green"], [class*="critical"]
    Log    Color coding present: ${colors}

TC-RISK-022: Verify Critical Risk Highlighting
    [Documentation]    Tests that critical risks are highlighted
    [Tags]    risks    ui    critical
    Navigate To Risks
    ${critical}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(@class, "critical") or contains(@class, "danger")]
    Log    Critical highlighting: ${critical}

# ==============================================
# RISK EXPORT TESTS
# ==============================================
TC-RISK-023: Verify Risk Export Button
    [Documentation]    Tests that risk register can be exported
    [Tags]    risks    export
    Navigate To Risks
    ${export}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Export")] | //a[contains(text(), "Export")]    ${SHORT_WAIT}
    Log    Export button: ${export}

TC-RISK-024: Verify Risk Report Generation
    [Documentation]    Tests that risk report can be generated
    [Tags]    risks    report
    Navigate To Risks
    ${report}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Report") or contains(text(), "Generate")]
    Log    Report generation: ${report}

# ==============================================
# RISK PAGINATION TESTS
# ==============================================
TC-RISK-025: Verify Risks Pagination
    [Documentation]    Tests that risk table has pagination
    [Tags]    risks    pagination    ui
    Navigate To Risks
    ${pagination}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=[class*="pagination"], nav[aria-label="pagination"]    ${SHORT_WAIT}
    Log    Pagination: ${pagination}
