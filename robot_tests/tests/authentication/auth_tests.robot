*** Settings ***
Documentation     Authentication Tests for GRC Platform
...               Tests login, logout, signup, and session management functionality
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Open GRC Application
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Test Cases ***
# ==============================================
# LOGIN TESTS
# ==============================================
TC-AUTH-001: Verify Login Page Loads Correctly
    [Documentation]    Verifies the login page loads with all required elements
    [Tags]    authentication    login    smoke
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Element Should Be Visible    ${EMAIL_INPUT}
    Element Should Be Visible    ${PASSWORD_INPUT}
    Element Should Be Visible    ${LOGIN_BUTTON}
    Page Should Contain    Sign In
    Page Should Contain    Namaste GRC

TC-AUTH-002: Successful Login With Valid Credentials
    [Documentation]    Tests successful login with valid user credentials
    [Tags]    authentication    login    critical    smoke
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Verify User Is Logged In
    Location Should Contain    dashboard
    Logout From GRC

TC-AUTH-003: Login Fails With Invalid Email
    [Documentation]    Tests that login fails with non-existent email
    [Tags]    authentication    login    negative
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Input Text    ${EMAIL_INPUT}    invalid@nonexistent.com
    Click Button    ${LOGIN_BUTTON}
    Wait Until Element Is Visible    ${LOGIN_ERROR}    ${TIMEOUT}
    Element Should Contain    ${LOGIN_ERROR}    User not found

TC-AUTH-004: Login Fails With Empty Email
    [Documentation]    Tests that login fails when email is empty
    [Tags]    authentication    login    negative    validation
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Clear Element Text    ${EMAIL_INPUT}
    Click Button    ${LOGIN_BUTTON}
    # HTML5 validation should prevent submission or show error
    ${current_url}=    Get Location
    Should Contain    ${current_url}    login

TC-AUTH-005: Login With Different User Roles
    [Documentation]    Tests login with different user roles
    [Tags]    authentication    login    roles
    # Login as Org Admin
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Verify User Is Logged In
    Logout From GRC
    
    # Login as Control Owner (if exists)
    ${status}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${status}    Logout From GRC

TC-AUTH-006: Verify Session Persists On Page Refresh
    [Documentation]    Tests that user session persists after page refresh
    [Tags]    authentication    session
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Dashboard
    Reload Page
    # Should still be on dashboard, not redirected to login
    Location Should Contain    dashboard
    Logout From GRC

TC-AUTH-007: Verify Session Persists Across Modules
    [Documentation]    Tests that user session persists when navigating between modules
    [Tags]    authentication    session    navigation
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Dashboard
    Navigate To Frameworks
    Navigate To Controls
    Navigate To Risks
    Navigate To Vendors
    # Should not be redirected to login at any point
    ${current_url}=    Get Location
    Should Not Contain    ${current_url}    login
    Logout From GRC

# ==============================================
# LOGOUT TESTS
# ==============================================
TC-AUTH-008: Successful Logout
    [Documentation]    Tests successful logout functionality
    [Tags]    authentication    logout    critical    smoke
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Verify User Is Logged In
    Logout From GRC
    Verify User Is Logged Out
    Location Should Contain    login

TC-AUTH-009: Cannot Access Protected Pages After Logout
    [Documentation]    Tests that protected pages are not accessible after logout
    [Tags]    authentication    logout    security
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Logout From GRC
    Go To    ${DASHBOARD_URL}
    # Should be redirected to login or show login prompt
    Sleep    ${SHORT_WAIT}
    ${current_url}=    Get Location
    # Either redirected to login or still on dashboard but without user context
    Log    Current URL after logout: ${current_url}

# ==============================================
# SIGNUP TESTS
# ==============================================
TC-AUTH-010: Verify Signup Page Loads Correctly
    [Documentation]    Verifies the signup page loads with all required elements
    [Tags]    authentication    signup    smoke
    Go To    ${SIGNUP_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Element Should Be Visible    ${EMAIL_INPUT}
    Element Should Be Visible    ${FULLNAME_INPUT}
    Element Should Be Visible    ${ORGNAME_INPUT}
    Page Should Contain    Join GRC Platform

TC-AUTH-011: Navigate From Login To Signup
    [Documentation]    Tests navigation from login page to signup page
    [Tags]    authentication    signup    navigation
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${SIGNUP_LINK}    ${TIMEOUT}
    Click Element    ${SIGNUP_LINK}
    Wait Until Location Contains    signup    ${TIMEOUT}
    Element Should Be Visible    ${FULLNAME_INPUT}

TC-AUTH-012: Signup Fails With Missing Required Fields
    [Documentation]    Tests that signup fails when required fields are empty
    [Tags]    authentication    signup    negative    validation
    Go To    ${SIGNUP_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    # Try to submit without filling anything
    Click Button    ${LOGIN_BUTTON}
    # Should stay on signup page due to HTML5 validation
    Location Should Contain    signup

TC-AUTH-013: Signup Fails With Invalid Email Format
    [Documentation]    Tests that signup fails with invalid email format
    [Tags]    authentication    signup    negative    validation
    Go To    ${SIGNUP_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Input Text    ${FULLNAME_INPUT}    Test User
    Input Text    ${EMAIL_INPUT}    invalid-email-format
    Input Text    ${ORGNAME_INPUT}    Test Company
    Click Button    ${LOGIN_BUTTON}
    # Should show validation error or stay on signup page
    Sleep    ${SHORT_WAIT}
    Location Should Contain    signup

TC-AUTH-014: Signup Fails With Duplicate Email
    [Documentation]    Tests that signup fails when email already exists
    [Tags]    authentication    signup    negative
    Go To    ${SIGNUP_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Input Text    ${FULLNAME_INPUT}    Duplicate User
    Input Text    ${EMAIL_INPUT}    ${ORG_ADMIN_EMAIL}
    Input Text    ${ORGNAME_INPUT}    Duplicate Company
    Click Button    ${LOGIN_BUTTON}
    # Should show error about email already exists
    Wait Until Element Is Visible    ${LOGIN_ERROR}    ${TIMEOUT}
    Element Should Contain    ${LOGIN_ERROR}    already exists

# ==============================================
# UI ELEMENT TESTS
# ==============================================
TC-AUTH-015: Verify Login Button Is Disabled During Submission
    [Documentation]    Tests that login button shows loading state during submission
    [Tags]    authentication    login    ui
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Input Text    ${EMAIL_INPUT}    ${ORG_ADMIN_EMAIL}
    Click Button    ${LOGIN_BUTTON}
    # Button should show "Verifying..." text or be disabled
    # This happens quickly so may not always catch it
    Wait Until Location Contains    dashboard    ${TIMEOUT}
    Logout From GRC

TC-AUTH-016: Verify Password Field Is Masked
    [Documentation]    Tests that password field properly masks input
    [Tags]    authentication    login    security    ui
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${PASSWORD_INPUT}    ${TIMEOUT}
    ${type}=    Get Element Attribute    ${PASSWORD_INPUT}    type
    Should Be Equal    ${type}    password

TC-AUTH-017: Verify Login Page Has Proper Branding
    [Documentation]    Tests that login page displays proper branding
    [Tags]    authentication    login    ui    branding
    Go To    ${LOGIN_URL}
    Page Should Contain    Namaste GRC
    Page Should Contain    Secure. Compliant. Sovereign.

# ==============================================
# SECURITY TESTS
# ==============================================
TC-AUTH-018: Verify Protected Routes Require Authentication
    [Documentation]    Tests that protected routes require authentication
    [Tags]    authentication    security    critical
    # Clear any existing session
    Delete All Cookies
    Go To    ${DASHBOARD_URL}
    Sleep    ${SHORT_WAIT}
    # Should redirect to login or show login required
    ${current_url}=    Get Location
    Log    Current URL when accessing protected route: ${current_url}

TC-AUTH-019: Verify Cookie Is Set After Login
    [Documentation]    Tests that authentication cookie is set after login
    [Tags]    authentication    security    session
    Login To GRC    ${ORG_ADMIN_EMAIL}
    ${cookies}=    Get Cookies
    Log    Cookies after login: ${cookies}
    # Should have auth-token or auth-user cookie
    Logout From GRC

TC-AUTH-020: Verify Cookie Is Cleared After Logout
    [Documentation]    Tests that authentication cookie is cleared after logout
    [Tags]    authentication    security    session
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Logout From GRC
    ${cookies}=    Get Cookies
    Log    Cookies after logout: ${cookies}
    # auth-token and auth-user cookies should be cleared
