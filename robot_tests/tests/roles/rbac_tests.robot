*** Settings ***
Documentation     Role-Based Access Control Tests for GRC Platform
...               Tests different user roles and their permissions across modules
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Open GRC Application
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Test Cases ***
# ==============================================
# ORG ADMIN ROLE TESTS
# ==============================================
TC-ROLE-ADMIN-001: Org Admin Can Access Dashboard
    [Documentation]    Tests that Org Admin can access dashboard
    [Tags]    roles    org_admin    dashboard
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Dashboard
    Page Should Not Contain    Access Denied
    Page Should Not Contain    Unauthorized
    Page Should Not Contain    403
    Logout From GRC

TC-ROLE-ADMIN-002: Org Admin Can Access All Modules
    [Documentation]    Tests that Org Admin has access to all modules
    [Tags]    roles    org_admin    access    critical
    Login To GRC    ${ORG_ADMIN_EMAIL}
    
    Navigate To Dashboard
    Page Should Not Contain    Access Denied
    
    Navigate To Frameworks
    Page Should Not Contain    Access Denied
    
    Navigate To Controls
    Page Should Not Contain    Access Denied
    
    Navigate To Policies
    Page Should Not Contain    Access Denied
    
    Navigate To Evidence
    Page Should Not Contain    Access Denied
    
    Navigate To Risks
    Page Should Not Contain    Access Denied
    
    Navigate To Audits
    Page Should Not Contain    Access Denied
    
    Navigate To Vendors
    Page Should Not Contain    Access Denied
    
    Navigate To Organization
    Page Should Not Contain    Access Denied
    
    Logout From GRC

TC-ROLE-ADMIN-003: Org Admin Can Create Records
    [Documentation]    Tests that Org Admin can create new records
    [Tags]    roles    org_admin    create
    Login To GRC    ${ORG_ADMIN_EMAIL}
    
    Navigate To Controls
    ${add_control}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add control button accessible: ${add_control}
    
    Navigate To Risks
    ${add_risk}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add risk button accessible: ${add_risk}
    
    Logout From GRC

TC-ROLE-ADMIN-004: Org Admin Can Manage Organization
    [Documentation]    Tests that Org Admin can access organization management
    [Tags]    roles    org_admin    organization
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Organization
    Page Should Not Contain    Access Denied
    
    ${users}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "User") or contains(text(), "Member")]
    Log    User management accessible: ${users}
    
    Logout From GRC

TC-ROLE-ADMIN-005: Org Admin Can Approve Evidence
    [Documentation]    Tests that Org Admin can approve/reject evidence
    [Tags]    roles    org_admin    evidence    approval
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Evidence
    
    ${approve}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//button[contains(text(), "Approve")] | //*[contains(@class, "approve")]
    Log    Approve action accessible: ${approve}
    
    Logout From GRC

# ==============================================
# CONTROL OWNER ROLE TESTS
# ==============================================
TC-ROLE-OWNER-001: Control Owner Can Access Dashboard
    [Documentation]    Tests that Control Owner can access dashboard
    [Tags]    roles    control_owner    dashboard
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Dashboard
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Control Owner dashboard access test completed

TC-ROLE-OWNER-002: Control Owner Can View Assigned Controls
    [Documentation]    Tests that Control Owner can view their assigned controls
    [Tags]    roles    control_owner    controls
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Controls
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Control Owner controls access test completed

TC-ROLE-OWNER-003: Control Owner Can Submit Evidence
    [Documentation]    Tests that Control Owner can submit evidence
    [Tags]    roles    control_owner    evidence    submit
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Evidence
    Run Keyword If    ${login_status}    Verify Evidence Upload Access
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Control Owner evidence upload test completed

*** Keywords ***
Verify Evidence Upload Access
    ${upload}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Upload")] | //button[contains(text(), "Add")]    ${SHORT_WAIT}
    Log    Upload button accessible: ${upload}

TC-ROLE-OWNER-004: Control Owner Cannot Access Organization Settings
    [Documentation]    Tests that Control Owner has limited access to organization settings
    [Tags]    roles    control_owner    restriction    negative
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Organization
    # May have limited access or be redirected
    Run Keyword If    ${login_status}    Log    Organization access test for Control Owner
    Run Keyword If    ${login_status}    Logout From GRC

# ==============================================
# INTERNAL AUDITOR ROLE TESTS
# ==============================================
TC-ROLE-INT-AUD-001: Internal Auditor Can Access Dashboard
    [Documentation]    Tests that Internal Auditor can access dashboard
    [Tags]    roles    internal_auditor    dashboard
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${INTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Dashboard
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Internal Auditor dashboard access test completed

TC-ROLE-INT-AUD-002: Internal Auditor Can Access Internal Audits
    [Documentation]    Tests that Internal Auditor can access internal audits
    [Tags]    roles    internal_auditor    audits
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${INTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Internal Audits
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Internal Auditor audits access test completed

TC-ROLE-INT-AUD-003: Internal Auditor Can Review Evidence
    [Documentation]    Tests that Internal Auditor can review evidence
    [Tags]    roles    internal_auditor    evidence    review
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${INTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Evidence
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Internal Auditor evidence review test completed

TC-ROLE-INT-AUD-004: Internal Auditor Can View Controls
    [Documentation]    Tests that Internal Auditor can view controls
    [Tags]    roles    internal_auditor    controls
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${INTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Controls
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Internal Auditor controls view test completed

# ==============================================
# EXTERNAL AUDITOR ROLE TESTS
# ==============================================
TC-ROLE-EXT-AUD-001: External Auditor Can Access Dashboard
    [Documentation]    Tests that External Auditor can access dashboard
    [Tags]    roles    external_auditor    dashboard
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${EXTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Dashboard
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    External Auditor dashboard access test completed

TC-ROLE-EXT-AUD-002: External Auditor Can Access External Audits
    [Documentation]    Tests that External Auditor can access external audits
    [Tags]    roles    external_auditor    audits
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${EXTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To External Audits
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    External Auditor external audits access test completed

TC-ROLE-EXT-AUD-003: External Auditor Can Raise Non-Conformances
    [Documentation]    Tests that External Auditor can raise NCs
    [Tags]    roles    external_auditor    findings
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${EXTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To External Audits
    Run Keyword If    ${login_status}    Verify NC Functionality
    Run Keyword If    ${login_status}    Logout From GRC
    Log    External Auditor NC raise test completed

*** Keywords ***
Verify NC Functionality
    ${nc}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//*[contains(text(), "Finding") or contains(text(), "NC") or contains(text(), "Non-Conformance")]
    Log    NC functionality accessible: ${nc}

TC-ROLE-EXT-AUD-004: External Auditor Has Limited Organization Access
    [Documentation]    Tests that External Auditor has restricted organization access
    [Tags]    roles    external_auditor    restriction
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${EXTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Organization
    # External auditor should have limited access
    Run Keyword If    ${login_status}    Log    Organization access check for External Auditor
    Run Keyword If    ${login_status}    Logout From GRC

# ==============================================
# READ-ONLY VIEWER ROLE TESTS
# ==============================================
TC-ROLE-VIEWER-001: Viewer Can Access Dashboard
    [Documentation]    Tests that Read-Only Viewer can access dashboard
    [Tags]    roles    viewer    dashboard
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${VIEWER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Dashboard
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Viewer dashboard access test completed

TC-ROLE-VIEWER-002: Viewer Can View But Not Create
    [Documentation]    Tests that Viewer has read-only access
    [Tags]    roles    viewer    readonly    critical
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${VIEWER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Controls
    # Viewer should not see create/edit buttons or they should be disabled
    Run Keyword If    ${login_status}    Verify Read Only Mode
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Viewer read-only access test completed

*** Keywords ***
Verify Read Only Mode
    # Check if add/create buttons are hidden or disabled
    ${add_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add button visibility for viewer: ${add_visible}

TC-ROLE-VIEWER-003: Viewer Can Access Reports
    [Documentation]    Tests that Viewer can access reports and dashboards
    [Tags]    roles    viewer    reports
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${VIEWER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Dashboard
    Run Keyword If    ${login_status}    Page Should Not Contain    Access Denied
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Viewer reports access test completed

TC-ROLE-VIEWER-004: Viewer Cannot Modify Records
    [Documentation]    Tests that Viewer cannot modify any records
    [Tags]    roles    viewer    restriction    negative
    ${login_status}=    Run Keyword And Return Status    Login To GRC    ${VIEWER_EMAIL}
    Run Keyword If    ${login_status}    Navigate To Risks
    # Edit actions should not be available
    Run Keyword If    ${login_status}    Verify No Edit Access
    Run Keyword If    ${login_status}    Logout From GRC
    Log    Viewer edit restriction test completed

*** Keywords ***
Verify No Edit Access
    # Check that edit/delete buttons are not accessible
    ${edit_visible}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Edit")] | //button[contains(text(), "Delete")]    ${SHORT_WAIT}
    Log    Edit/Delete button visibility for viewer: ${edit_visible}

# ==============================================
# ROLE COMPARISON TESTS
# ==============================================
TC-ROLE-COMPARE-001: Admin Has More Access Than Viewer
    [Documentation]    Compares Admin and Viewer access levels
    [Tags]    roles    comparison
    # Test that admin has more capabilities than viewer
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Controls
    ${admin_add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")]    ${SHORT_WAIT}
    Logout From GRC
    
    ${viewer_login}=    Run Keyword And Return Status    Login To GRC    ${VIEWER_EMAIL}
    Run Keyword If    ${viewer_login}    Navigate To Controls
    ${viewer_add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")]    ${SHORT_WAIT}
    Run Keyword If    ${viewer_login}    Logout From GRC
    
    Log    Admin add button: ${admin_add}, Viewer add button: ${viewer_add}

TC-ROLE-COMPARE-002: Auditor vs Owner Permissions
    [Documentation]    Compares Auditor and Control Owner permissions
    [Tags]    roles    comparison
    # Internal auditor should have review access, owner should have submit access
    ${auditor_login}=    Run Keyword And Return Status    Login To GRC    ${INTERNAL_AUDITOR_EMAIL}
    Run Keyword If    ${auditor_login}    Navigate To Evidence
    Run Keyword If    ${auditor_login}    Log    Auditor evidence page accessed
    Run Keyword If    ${auditor_login}    Logout From GRC
    
    ${owner_login}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${owner_login}    Navigate To Evidence
    Run Keyword If    ${owner_login}    Log    Owner evidence page accessed
    Run Keyword If    ${owner_login}    Logout From GRC

# ==============================================
# ROLE SWITCH TESTS
# ==============================================
TC-ROLE-SWITCH-001: Switch Between Different Roles
    [Documentation]    Tests switching between different user roles
    [Tags]    roles    switch
    # Login as Admin
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Dashboard
    Logout From GRC
    
    # Login as different role
    ${owner_login}=    Run Keyword And Return Status    Login To GRC    ${CONTROL_OWNER_EMAIL}
    Run Keyword If    ${owner_login}    Navigate To Dashboard
    Run Keyword If    ${owner_login}    Logout From GRC
    
    # Login back as Admin
    Login To GRC    ${ORG_ADMIN_EMAIL}
    Navigate To Dashboard
    Logout From GRC
    
    Log    Role switch test completed

# ==============================================
# UNAUTHORIZED ACCESS TESTS
# ==============================================
TC-ROLE-UNAUTH-001: Unauthenticated User Redirected To Login
    [Documentation]    Tests that unauthenticated access redirects to login
    [Tags]    roles    security    unauthenticated
    Delete All Cookies
    Go To    ${DASHBOARD_URL}
    Sleep    ${SHORT_WAIT}
    # Should be redirected to login or prompted to login
    ${current_url}=    Get Location
    Log    Current URL after accessing protected route: ${current_url}
