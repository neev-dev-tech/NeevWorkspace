*** Settings ***
Library           SeleniumLibrary
Library           Collections
Library           String
Library           DateTime
Library           OperatingSystem
Resource          variables.robot

*** Keywords ***
# ==============================================
# BROWSER MANAGEMENT
# ==============================================
Open GRC Application
    [Documentation]    Opens browser and navigates to the GRC application.
    ...                Automatically uses headless mode if HEADLESS variable is true.
    ${headless}=    Get Variable Value    ${HEADLESS}    false
    Run Keyword If    '${headless}' == 'true'    Open GRC Application Headless
    ...    ELSE    Open GRC Application Normal

Open GRC Application Normal
    [Documentation]    Opens browser in normal (visible) mode
    Open Browser    ${BASE_URL}    ${BROWSER}
    Maximize Browser Window
    Set Selenium Timeout    ${TIMEOUT}
    Set Selenium Implicit Wait    ${IMPLICIT_WAIT}

Open GRC Application Headless
    [Documentation]    Opens browser in headless mode for CI/CD
    Open Browser    ${BASE_URL}    headlesschrome
    Set Window Size    1920    1080
    Set Selenium Timeout    ${TIMEOUT}
    Set Selenium Implicit Wait    ${IMPLICIT_WAIT}
    Sleep    2s    # Allow page to fully load in headless mode

Close GRC Application
    [Documentation]    Closes all browser windows
    Close All Browsers

# ==============================================
# AUTHENTICATION KEYWORDS
# ==============================================
Login To GRC
    [Documentation]    Logs in with provided credentials
    [Arguments]    ${email}    ${password}=${EMPTY}
    ${is_login_page}=    Run Keyword And Return Status    Location Should Contain    login
    Run Keyword If    not ${is_login_page}    Logout From GRC
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Clear Element Text    ${EMAIL_INPUT}
    Input Text    ${EMAIL_INPUT}    ${email}
    ${password_exists}=    Run Keyword And Return Status    Element Should Be Visible    ${PASSWORD_INPUT}
    Run Keyword If    ${password_exists} and "${password}" != "${EMPTY}"    Input Text    ${PASSWORD_INPUT}    ${password}
    Click Button    ${LOGIN_BUTTON}
    Wait Until Location Contains    dashboard    ${TIMEOUT}

Login As Org Admin
    [Documentation]    Logs in as Organization Administrator
    Login To GRC    ${ORG_ADMIN_EMAIL}    ${ORG_ADMIN_PASSWORD}

Login As Control Owner
    [Documentation]    Logs in as Control Owner
    Login To GRC    ${CONTROL_OWNER_EMAIL}    ${CONTROL_OWNER_PASSWORD}

Login As Internal Auditor
    [Documentation]    Logs in as Internal Auditor
    Login To GRC    ${INTERNAL_AUDITOR_EMAIL}    ${INTERNAL_AUDITOR_PASSWORD}

Login As External Auditor
    [Documentation]    Logs in as External Auditor
    Login To GRC    ${EXTERNAL_AUDITOR_EMAIL}    ${EXTERNAL_AUDITOR_PASSWORD}

Login As Viewer
    [Documentation]    Logs in as Read-Only Viewer
    Login To GRC    ${VIEWER_EMAIL}    ${VIEWER_PASSWORD}

Logout From GRC
    [Documentation]    Logs out from the application
    ${profile_visible}=    Run Keyword And Return Status    Element Should Be Visible    ${PROFILE_DROPDOWN}
    Return From Keyword If    not ${profile_visible}
    Click Element    ${PROFILE_DROPDOWN}
    Wait Until Element Is Visible    ${SIGNOUT_BUTTON}    ${TIMEOUT}
    Click Element    ${SIGNOUT_BUTTON}
    Wait Until Location Contains    login    ${TIMEOUT}

Verify User Is Logged In
    [Documentation]    Verifies that a user is currently logged in
    [Arguments]    ${expected_name}=${EMPTY}
    Wait Until Location Does Not Contain    login    ${TIMEOUT}
    Page Should Not Contain    Sign In
    Run Keyword If    "${expected_name}" != "${EMPTY}"    Page Should Contain    ${expected_name}

Verify User Is Logged Out
    [Documentation]    Verifies that the user is logged out
    Location Should Contain    login
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}

# ==============================================
# NAVIGATION KEYWORDS
# ==============================================
Navigate To Dashboard
    [Documentation]    Navigates to the Dashboard page
    Go To    ${DASHBOARD_URL}
    Wait Until Location Contains    dashboard    ${TIMEOUT}

Navigate To Frameworks
    [Documentation]    Navigates to the Frameworks page
    Go To    ${FRAMEWORKS_URL}
    Wait Until Location Contains    frameworks    ${TIMEOUT}

Navigate To Controls
    [Documentation]    Navigates to the Controls page
    Go To    ${CONTROLS_URL}
    Wait Until Location Contains    controls    ${TIMEOUT}

Navigate To Policies
    [Documentation]    Navigates to the Policies page
    Go To    ${POLICIES_URL}
    Wait Until Location Contains    policies    ${TIMEOUT}

Navigate To Evidence
    [Documentation]    Navigates to the Evidence page
    Go To    ${EVIDENCE_URL}
    Wait Until Location Contains    evidence    ${TIMEOUT}

Navigate To Risks
    [Documentation]    Navigates to the Risks page
    Go To    ${RISKS_URL}
    Wait Until Location Contains    risks    ${TIMEOUT}

Navigate To Audits
    [Documentation]    Navigates to the Audits page
    Go To    ${AUDITS_URL}
    Wait Until Location Contains    audits    ${TIMEOUT}

Navigate To Internal Audits
    [Documentation]    Navigates to Internal Audits
    Go To    ${AUDITS_URL}/internal
    Wait Until Location Contains    internal    ${TIMEOUT}

Navigate To External Audits
    [Documentation]    Navigates to External Audits
    Go To    ${AUDITS_URL}/external
    Wait Until Location Contains    external    ${TIMEOUT}

Navigate To Vendors
    [Documentation]    Navigates to the Vendors page
    Go To    ${VENDORS_URL}
    Wait Until Location Contains    vendors    ${TIMEOUT}

Navigate To Integrations
    [Documentation]    Navigates to the Integrations page
    Go To    ${INTEGRATIONS_URL}
    Wait Until Location Contains    integrations    ${TIMEOUT}

Navigate To Vault
    [Documentation]    Navigates to the Vault page
    Go To    ${VAULT_URL}
    Wait Until Location Contains    vault    ${TIMEOUT}

Navigate To Organization
    [Documentation]    Navigates to the Organization page
    Go To    ${ORGANIZATION_URL}
    Wait Until Location Contains    organization    ${TIMEOUT}

Navigate To DPDP
    [Documentation]    Navigates to the DPDP Compliance page
    Go To    ${DPDP_URL}
    Wait Until Location Contains    dpdp    ${TIMEOUT}

Navigate To Trust Center
    [Documentation]    Navigates to the Trust Center
    Go To    ${TRUST_URL}
    Wait Until Location Contains    trust    ${TIMEOUT}

Navigate To Wizard
    [Documentation]    Navigates to the Compliance Wizard
    Go To    ${WIZARD_URL}
    Wait Until Location Contains    wizard    ${TIMEOUT}

Navigate To Cloud Security
    [Documentation]    Navigates to Cloud Security page
    Go To    ${CLOUD_URL}
    Wait Until Location Contains    cloud    ${TIMEOUT}

Navigate To Tests
    [Documentation]    Navigates to Automated Tests page
    Go To    ${TESTS_URL}
    Wait Until Location Contains    tests    ${TIMEOUT}

# ==============================================
# PAGE VERIFICATION KEYWORDS
# ==============================================
Verify Page Loaded
    [Documentation]    Verifies that a page has loaded correctly
    [Arguments]    ${expected_text}
    Wait Until Page Contains    ${expected_text}    ${TIMEOUT}

Verify Page Title Contains
    [Documentation]    Verifies the page title contains expected text
    [Arguments]    ${expected_title}
    ${title}=    Get Title
    Should Contain    ${title}    ${expected_title}

Verify Element Present
    [Documentation]    Verifies an element is present on the page
    [Arguments]    ${locator}
    Wait Until Element Is Visible    ${locator}    ${TIMEOUT}

Verify Element Not Present
    [Documentation]    Verifies an element is not present on the page
    [Arguments]    ${locator}
    Wait Until Element Is Not Visible    ${locator}    ${TIMEOUT}

# ==============================================
# TABLE OPERATIONS
# ==============================================
Verify Table Has Data
    [Documentation]    Verifies that a table contains at least one row of data
    [Arguments]    ${table_locator}=${TABLE_CONTAINER}
    Wait Until Element Is Visible    ${table_locator}    ${TIMEOUT}
    ${rows}=    Get Element Count    ${table_locator}//tr
    Should Be True    ${rows} > 0    Table should have at least one row

Get Table Row Count
    [Documentation]    Returns the number of rows in a table
    [Arguments]    ${table_locator}=${TABLE_CONTAINER}
    ${count}=    Get Element Count    ${table_locator}//tbody//tr
    RETURN    ${count}

Click Table Row
    [Documentation]    Clicks on a specific table row
    [Arguments]    ${row_index}    ${table_locator}=${TABLE_CONTAINER}
    Click Element    ${table_locator}//tbody//tr[${row_index}]

# ==============================================
# MODAL OPERATIONS
# ==============================================
Wait For Modal To Open
    [Documentation]    Waits for a modal dialog to open
    Wait Until Element Is Visible    ${MODAL}    ${TIMEOUT}

Wait For Modal To Close
    [Documentation]    Waits for a modal dialog to close
    Wait Until Element Is Not Visible    ${MODAL}    ${TIMEOUT}

Close Modal
    [Documentation]    Closes an open modal
    ${close_visible}=    Run Keyword And Return Status    Element Should Be Visible    ${MODAL_CLOSE}
    Run Keyword If    ${close_visible}    Click Element    ${MODAL_CLOSE}
    Wait For Modal To Close

# ==============================================
# BUTTON OPERATIONS
# ==============================================
Click Add Button
    [Documentation]    Clicks the Add/Create/New button
    Wait Until Element Is Visible    ${ADD_BUTTON}    ${TIMEOUT}
    Click Element    ${ADD_BUTTON}

Click Save Button
    [Documentation]    Clicks the Save/Submit button
    Wait Until Element Is Visible    ${SAVE_BUTTON}    ${TIMEOUT}
    Click Element    ${SAVE_BUTTON}

Click Delete Button
    [Documentation]    Clicks the Delete/Remove button
    Wait Until Element Is Visible    ${DELETE_BUTTON}    ${TIMEOUT}
    Click Element    ${DELETE_BUTTON}

Click Edit Button
    [Documentation]    Clicks the Edit/Modify button
    Wait Until Element Is Visible    ${EDIT_BUTTON}    ${TIMEOUT}
    Click Element    ${EDIT_BUTTON}

Click Cancel Button
    [Documentation]    Clicks the Cancel button
    Wait Until Element Is Visible    ${CANCEL_BUTTON}    ${TIMEOUT}
    Click Element    ${CANCEL_BUTTON}

Click Button By Text
    [Documentation]    Clicks a button by its visible text
    [Arguments]    ${button_text}
    ${locator}=    Set Variable    xpath=//button[contains(text(), "${button_text}")]
    Wait Until Element Is Visible    ${locator}    ${TIMEOUT}
    Click Element    ${locator}

# ==============================================
# FORM OPERATIONS
# ==============================================
Fill Text Field
    [Documentation]    Fills a text field with the provided value
    [Arguments]    ${locator}    ${value}
    Wait Until Element Is Visible    ${locator}    ${TIMEOUT}
    Clear Element Text    ${locator}
    Input Text    ${locator}    ${value}

Select Dropdown Option
    [Documentation]    Selects an option from a dropdown
    [Arguments]    ${locator}    ${value}
    Wait Until Element Is Visible    ${locator}    ${TIMEOUT}
    Select From List By Value    ${locator}    ${value}

Select Dropdown By Label
    [Documentation]    Selects an option from a dropdown by visible label
    [Arguments]    ${locator}    ${label}
    Wait Until Element Is Visible    ${locator}    ${TIMEOUT}
    Select From List By Label    ${locator}    ${label}

# ==============================================
# NOTIFICATION VERIFICATION
# ==============================================
Verify Success Message
    [Documentation]    Verifies that a success message is displayed
    [Arguments]    ${expected_message}=${EMPTY}
    Wait Until Element Is Visible    ${SUCCESS_TOAST}    ${TIMEOUT}
    Run Keyword If    "${expected_message}" != "${EMPTY}"    Element Should Contain    ${SUCCESS_TOAST}    ${expected_message}

Verify Error Message
    [Documentation]    Verifies that an error message is displayed
    [Arguments]    ${expected_message}=${EMPTY}
    Wait Until Element Is Visible    ${ERROR_TOAST}    ${TIMEOUT}
    Run Keyword If    "${expected_message}" != "${EMPTY}"    Element Should Contain    ${ERROR_TOAST}    ${expected_message}

# ==============================================
# UTILITY KEYWORDS
# ==============================================
Generate Unique ID
    [Documentation]    Generates a unique identifier
    ${timestamp}=    Get Current Date    result_format=%Y%m%d%H%M%S
    ${random}=    Evaluate    random.randint(1000, 9999)    modules=random
    RETURN    ${timestamp}${random}

Take Screenshot On Failure
    [Documentation]    Takes a screenshot when a test fails
    Capture Page Screenshot

Wait And Click
    [Documentation]    Waits for element and clicks it
    [Arguments]    ${locator}
    Wait Until Element Is Visible    ${locator}    ${TIMEOUT}
    Wait Until Element Is Enabled    ${locator}    ${TIMEOUT}
    Click Element    ${locator}

Scroll To Element
    [Documentation]    Scrolls to make an element visible
    [Arguments]    ${locator}
    Scroll Element Into View    ${locator}
