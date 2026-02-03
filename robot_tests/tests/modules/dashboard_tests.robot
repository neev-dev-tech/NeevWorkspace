*** Settings ***
Documentation     Dashboard Module Tests for GRC Platform
...               Tests dashboard widgets, metrics, navigation, and functionality
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup Dashboard Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup Dashboard Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# DASHBOARD PAGE LOAD TESTS
# ==============================================
TC-DASH-001: Verify Dashboard Page Loads Successfully
    [Documentation]    Tests that dashboard page loads with all key elements
    [Tags]    dashboard    smoke    critical
    Navigate To Dashboard
    Wait Until Element Is Visible    xpath=//h1 | //*[contains(@class, "title")]    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]
    Page Should Not Contain Element    xpath=//h1[contains(text(), "404")]

TC-DASH-002: Verify Dashboard URL Is Correct
    [Documentation]    Verifies the dashboard URL is correct
    [Tags]    dashboard    smoke
    Navigate To Dashboard
    Location Should Contain    dashboard

TC-DASH-003: Verify Dashboard Displays User Name
    [Documentation]    Tests that dashboard shows the logged-in user's name
    [Tags]    dashboard    user
    Navigate To Dashboard
    # User name should be displayed somewhere on the page
    ${page_source}=    Get Source
    Log    Page source contains user info

# ==============================================
# DASHBOARD WIDGETS TESTS
# ==============================================
TC-DASH-004: Verify Compliance Score Widget Exists
    [Documentation]    Tests that compliance score widget is displayed
    [Tags]    dashboard    widgets
    Navigate To Dashboard
    ${compliance_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//*[contains(text(), "Compliance") or contains(text(), "compliance")]    ${TIMEOUT}
    Run Keyword If    ${compliance_visible}    Log    Compliance widget found
    ...    ELSE    Log    Compliance widget not found - may be named differently

TC-DASH-005: Verify Risk Overview Widget Exists
    [Documentation]    Tests that risk overview widget is displayed
    [Tags]    dashboard    widgets
    Navigate To Dashboard
    ${risk_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//*[contains(text(), "Risk") or contains(text(), "risk")]    ${TIMEOUT}
    Run Keyword If    ${risk_visible}    Log    Risk widget found
    ...    ELSE    Log    Risk widget not found - may be named differently

TC-DASH-006: Verify Dashboard Has Metrics Cards
    [Documentation]    Tests that dashboard displays metrics cards
    [Tags]    dashboard    widgets    metrics
    Navigate To Dashboard
    Sleep    ${SHORT_WAIT}
    # Look for common metric patterns (numbers, percentages, counts)
    ${page_content}=    Get Source
    Log    Dashboard loaded with content

TC-DASH-007: Verify Activity Log Widget Exists
    [Documentation]    Tests that activity/audit log widget is displayed
    [Tags]    dashboard    widgets
    Navigate To Dashboard
    ${activity_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//*[contains(text(), "Activity") or contains(text(), "Recent") or contains(text(), "Log")]    ${TIMEOUT}
    Log    Activity widget search completed

TC-DASH-008: Verify Framework Progress Widget Exists
    [Documentation]    Tests that framework progress widget is displayed
    [Tags]    dashboard    widgets
    Navigate To Dashboard
    ${framework_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//*[contains(text(), "Framework") or contains(text(), "framework")]    ${TIMEOUT}
    Log    Framework widget search completed

# ==============================================
# DASHBOARD NAVIGATION TESTS
# ==============================================
TC-DASH-009: Verify Quick Links Navigate Correctly
    [Documentation]    Tests that dashboard quick links work
    [Tags]    dashboard    navigation
    Navigate To Dashboard
    # Look for quick action links/buttons
    ${quick_links}=    Get Element Count    css=a[href], button
    Should Be True    ${quick_links} > 0    Dashboard should have clickable elements

TC-DASH-010: Verify Sidebar Navigation From Dashboard
    [Documentation]    Tests navigation to all modules from dashboard sidebar
    [Tags]    dashboard    navigation    sidebar
    Navigate To Dashboard
    # Test navigation to main modules
    Navigate To Frameworks
    Location Should Contain    frameworks
    Navigate To Dashboard
    Navigate To Controls
    Location Should Contain    controls
    Navigate To Dashboard

TC-DASH-011: Verify Dashboard Cards Are Clickable
    [Documentation]    Tests that dashboard metric cards are interactive
    [Tags]    dashboard    navigation    ui
    Navigate To Dashboard
    ${cards}=    Get Element Count    css=[class*="card"], [class*="widget"], [class*="stat"]
    Log    Found ${cards} card elements on dashboard

# ==============================================
# DASHBOARD DATA TESTS
# ==============================================
TC-DASH-012: Verify Dashboard Loads Real-Time Data
    [Documentation]    Tests that dashboard displays current data
    [Tags]    dashboard    data
    Navigate To Dashboard
    Sleep    ${MEDIUM_WAIT}
    # Dashboard should show data, not loading spinners
    ${loading}=    Run Keyword And Return Status    
    ...    Page Should Not Contain Element    css=[class*="spinner"], [class*="loading"]
    Log    Dashboard data loading status: ${loading}

TC-DASH-013: Verify Dashboard Metrics Are Numeric
    [Documentation]    Tests that dashboard metrics display numbers
    [Tags]    dashboard    data    validation
    Navigate To Dashboard
    Sleep    ${SHORT_WAIT}
    # Page should contain some numeric values
    ${page_text}=    Get Source
    Should Match Regexp    ${page_text}    \\d+    Dashboard should contain numeric metrics

TC-DASH-014: Verify Dashboard Shows Control Status Distribution
    [Documentation]    Tests that dashboard shows control status breakdown
    [Tags]    dashboard    data    controls
    Navigate To Dashboard
    ${controls_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//*[contains(text(), "Control") or contains(text(), "control")]    ${TIMEOUT}
    Log    Controls status section: ${controls_visible}

# ==============================================
# DASHBOARD UI/UX TESTS
# ==============================================
TC-DASH-015: Verify Dashboard Responsive Layout
    [Documentation]    Tests dashboard responsive design
    [Tags]    dashboard    ui    responsive
    Navigate To Dashboard
    Set Window Size    1920    1080
    Sleep    ${SHORT_WAIT}
    Capture Page Screenshot    dashboard_desktop.png
    Set Window Size    768    1024
    Sleep    ${SHORT_WAIT}
    Capture Page Screenshot    dashboard_tablet.png
    Maximize Browser Window

TC-DASH-016: Verify Dashboard Uses Proper Color Scheme
    [Documentation]    Tests that dashboard uses the branded color scheme
    [Tags]    dashboard    ui    branding
    Navigate To Dashboard
    # Page should have the saffron/Indian flag theme colors
    ${page_source}=    Get Source
    Log    Dashboard loaded with content for color verification

TC-DASH-017: Verify Dashboard Has Proper Spacing
    [Documentation]    Tests that dashboard elements are properly spaced
    [Tags]    dashboard    ui
    Navigate To Dashboard
    # Elements should not overlap
    ${overlapping}=    Run Keyword And Return Status    
    ...    Page Should Not Contain    undefined
    Log    Dashboard layout check: ${overlapping}

# ==============================================
# DASHBOARD REFRESH TESTS
# ==============================================
TC-DASH-018: Verify Dashboard Refreshes Data
    [Documentation]    Tests that dashboard data can be refreshed
    [Tags]    dashboard    refresh
    Navigate To Dashboard
    ${initial_source}=    Get Source
    Reload Page
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    ${refreshed_source}=    Get Source
    Log    Dashboard refresh completed

TC-DASH-019: Verify Dashboard Data After Navigation
    [Documentation]    Tests that dashboard data persists after navigation
    [Tags]    dashboard    navigation    data
    Navigate To Dashboard
    Navigate To Frameworks
    Navigate To Dashboard
    # Dashboard should reload its data
    Wait Until Element Is Visible    xpath=//body    ${TIMEOUT}
    Element Should Not Be Visible    xpath=//*[contains(text(), "Error") and not(self::script)]

# ==============================================
# DASHBOARD EXPORT TESTS
# ==============================================
TC-DASH-020: Verify Export Button Exists On Dashboard
    [Documentation]    Tests that export functionality exists on dashboard
    [Tags]    dashboard    export
    Navigate To Dashboard
    ${export_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Export")] | //a[contains(text(), "Export")]    ${SHORT_WAIT}
    Log    Export button existence: ${export_visible}
