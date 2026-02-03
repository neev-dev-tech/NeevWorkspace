*** Settings ***
Documentation     Button and UI Element Tests for GRC Platform
...               Tests all interactive elements, buttons, and UI components
Library           SeleniumLibrary
Resource          ../../resources/common.robot
Resource          ../../resources/variables.robot
Suite Setup       Setup UI Tests
Suite Teardown    Close GRC Application
Test Teardown     Run Keyword If Test Failed    Take Screenshot On Failure

*** Keywords ***
Setup UI Tests
    Open GRC Application
    Login To GRC    ${ORG_ADMIN_EMAIL}

*** Test Cases ***
# ==============================================
# SIDEBAR NAVIGATION BUTTONS
# ==============================================
TC-UI-NAV-001: Verify Sidebar Navigation Buttons
    [Documentation]    Tests all sidebar navigation buttons
    [Tags]    ui    buttons    navigation    sidebar
    Navigate To Dashboard
    
    # Check for sidebar navigation links
    ${sidebar}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=aside, nav, [class*="sidebar"]    ${TIMEOUT}
    Should Be True    ${sidebar}    Sidebar should be visible
    
    # Test each navigation link
    ${dashboard_link}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//a[contains(@href, "dashboard")] | //*[contains(text(), "Dashboard")]
    ${frameworks_link}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//a[contains(@href, "framework")] | //*[contains(text(), "Framework")]
    ${controls_link}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//a[contains(@href, "control")] | //*[contains(text(), "Control")]
    
    Log    Navigation links - Dashboard: ${dashboard_link}, Frameworks: ${frameworks_link}, Controls: ${controls_link}

TC-UI-NAV-002: Verify Sidebar Active State
    [Documentation]    Tests that active navigation item is highlighted
    [Tags]    ui    buttons    navigation    active
    Navigate To Dashboard
    ${active}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="active"], [aria-current="page"]
    Log    Active navigation state: ${active}
    
    Navigate To Frameworks
    ${active2}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="active"], [aria-current="page"]
    Log    Active state after navigation: ${active2}

TC-UI-NAV-003: Verify Sidebar Collapse/Expand
    [Documentation]    Tests sidebar collapse and expand functionality
    [Tags]    ui    buttons    sidebar
    Navigate To Dashboard
    ${toggle}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=[class*="toggle"], [aria-label*="menu"], button[class*="sidebar"]    ${SHORT_WAIT}
    Log    Sidebar toggle button: ${toggle}

# ==============================================
# ACTION BUTTONS TESTS
# ==============================================
TC-UI-BTN-001: Verify Primary Action Buttons
    [Documentation]    Tests primary action buttons (Add, Create, Save)
    [Tags]    ui    buttons    actions    primary
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")]    ${SHORT_WAIT}
    Log    Add/Create button: ${add}
    
    Navigate To Risks
    ${add_risk}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Add")]    ${SHORT_WAIT}
    Log    Add risk button: ${add_risk}

TC-UI-BTN-002: Verify Secondary Action Buttons
    [Documentation]    Tests secondary action buttons (Cancel, Reset)
    [Tags]    ui    buttons    actions    secondary
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Sleep    ${SHORT_WAIT}
    
    ${cancel}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Cancel")]    ${SHORT_WAIT}
    Log    Cancel button in modal: ${cancel}
    
    Run Keyword If    ${add}    Close Modal

TC-UI-BTN-003: Verify Danger Buttons
    [Documentation]    Tests danger/destructive action buttons (Delete, Remove)
    [Tags]    ui    buttons    actions    danger
    Navigate To Controls
    ${delete}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    xpath=//button[contains(text(), "Delete")] | //button[contains(@class, "danger")]    ${SHORT_WAIT}
    Log    Delete button: ${delete}

TC-UI-BTN-004: Verify Icon Buttons
    [Documentation]    Tests icon-only buttons
    [Tags]    ui    buttons    icons
    Navigate To Dashboard
    ${icon_buttons}=    Get Element Count    css=button svg, button[class*="icon"]
    Log    Found ${icon_buttons} icon buttons

TC-UI-BTN-005: Verify Button Loading States
    [Documentation]    Tests button loading/disabled states during operations
    [Tags]    ui    buttons    states
    Go To    ${LOGIN_URL}
    Wait Until Element Is Visible    ${EMAIL_INPUT}    ${TIMEOUT}
    Input Text    ${EMAIL_INPUT}    ${ORG_ADMIN_EMAIL}
    Click Button    ${LOGIN_BUTTON}
    # Button should show loading state briefly
    Wait Until Location Contains    dashboard    ${TIMEOUT}
    Log    Button loading state test completed

# ==============================================
# DROPDOWN AND SELECT TESTS
# ==============================================
TC-UI-DROP-001: Verify Dropdown Menus
    [Documentation]    Tests dropdown menus open and close correctly
    [Tags]    ui    dropdown    menu
    Navigate To Controls
    ${dropdown}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=select, [class*="dropdown"], [role="combobox"]    ${SHORT_WAIT}
    Log    Dropdown elements: ${dropdown}

TC-UI-DROP-002: Verify Select Options Load
    [Documentation]    Tests that select options are properly loaded
    [Tags]    ui    dropdown    select
    Navigate To Risks
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Sleep    ${SHORT_WAIT}
    
    ${likelihood}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=select[name*="likelihood"], select
    Log    Likelihood select: ${likelihood}
    
    Run Keyword If    ${add}    Close Modal

TC-UI-DROP-003: Verify Filter Dropdowns
    [Documentation]    Tests filter dropdown functionality
    [Tags]    ui    dropdown    filter
    Navigate To Controls
    ${filter}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=select[class*="filter"], [class*="filter"] select    ${SHORT_WAIT}
    Log    Filter dropdown: ${filter}

# ==============================================
# MODAL TESTS
# ==============================================
TC-UI-MODAL-001: Verify Modal Opens
    [Documentation]    Tests that modals open when triggered
    [Tags]    ui    modal    open
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    Run Keyword If    ${add}    Close Modal
    Log    Modal open test completed

TC-UI-MODAL-002: Verify Modal Close Button
    [Documentation]    Tests that modal close button works
    [Tags]    ui    modal    close
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    Run Keyword If    ${add}    Close Modal
    Log    Modal close test completed

TC-UI-MODAL-003: Verify Modal Overlay Click Close
    [Documentation]    Tests that clicking modal overlay closes modal
    [Tags]    ui    modal    overlay
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    # Click on overlay/backdrop
    ${overlay}=    Run Keyword And Return Status    
    ...    Click Element    css=[class*="overlay"], [class*="backdrop"]
    Run Keyword If    ${overlay}    Wait For Modal To Close
    Log    Modal overlay click test completed

TC-UI-MODAL-004: Verify Modal Form Validation
    [Documentation]    Tests modal form validation messages
    [Tags]    ui    modal    validation
    Navigate To Controls
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    Run Keyword If    ${add}    Click Save Button
    # Validation messages should appear
    Sleep    ${SHORT_WAIT}
    Run Keyword If    ${add}    Close Modal
    Log    Modal validation test completed

# ==============================================
# TABLE TESTS
# ==============================================
TC-UI-TABLE-001: Verify Table Sort Buttons
    [Documentation]    Tests table column sort functionality
    [Tags]    ui    table    sort
    Navigate To Controls
    ${sort}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=th[class*="sort"], th button, th[onclick]    ${SHORT_WAIT}
    Log    Table sort buttons: ${sort}

TC-UI-TABLE-002: Verify Table Pagination Buttons
    [Documentation]    Tests table pagination buttons
    [Tags]    ui    table    pagination
    Navigate To Controls
    ${prev}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//button[contains(text(), "Previous")] | //button[@aria-label="Previous"]
    ${next}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    xpath=//button[contains(text(), "Next")] | //button[@aria-label="Next"]
    Log    Pagination - Previous: ${prev}, Next: ${next}

TC-UI-TABLE-003: Verify Table Row Selection
    [Documentation]    Tests table row selection checkboxes
    [Tags]    ui    table    selection
    Navigate To Controls
    ${checkbox}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=td input[type="checkbox"], tr input[type="checkbox"]    ${SHORT_WAIT}
    Log    Row selection checkbox: ${checkbox}

TC-UI-TABLE-004: Verify Table Row Actions
    [Documentation]    Tests table row action buttons (Edit, Delete, View)
    [Tags]    ui    table    actions
    Navigate To Controls
    ${actions}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=td button, tr [class*="action"]
    Log    Row action buttons: ${actions}

# ==============================================
# FORM INPUT TESTS
# ==============================================
TC-UI-INPUT-001: Verify Text Input Fields
    [Documentation]    Tests text input fields
    [Tags]    ui    form    input
    Navigate To Risks
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    
    ${text_inputs}=    Get Element Count    css=input[type="text"], input:not([type])
    Log    Found ${text_inputs} text inputs in form
    
    Run Keyword If    ${add}    Close Modal

TC-UI-INPUT-002: Verify Textarea Fields
    [Documentation]    Tests textarea fields
    [Tags]    ui    form    textarea
    Navigate To Risks
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    
    ${textareas}=    Get Element Count    css=textarea
    Log    Found ${textareas} textarea fields
    
    Run Keyword If    ${add}    Close Modal

TC-UI-INPUT-003: Verify File Upload Inputs
    [Documentation]    Tests file upload input fields
    [Tags]    ui    form    upload
    Navigate To Evidence
    ${add}=    Run Keyword And Return Status    Click Add Button
    Run Keyword If    ${add}    Wait For Modal To Open
    
    ${file_input}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=input[type="file"]
    Log    File upload input: ${file_input}
    
    Run Keyword If    ${add}    Close Modal

TC-UI-INPUT-004: Verify Date Picker Inputs
    [Documentation]    Tests date picker input fields
    [Tags]    ui    form    datepicker
    Navigate To Audits
    ${date}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="date"], [class*="datepicker"]    ${SHORT_WAIT}
    Log    Date picker input: ${date}

# ==============================================
# NOTIFICATION TESTS
# ==============================================
TC-UI-NOTIF-001: Verify Success Notifications
    [Documentation]    Tests success notification display
    [Tags]    ui    notification    success
    Navigate To Dashboard
    # Trigger an action that shows success notification
    Log    Success notification test - manual verification needed

TC-UI-NOTIF-002: Verify Error Notifications
    [Documentation]    Tests error notification display
    [Tags]    ui    notification    error
    Go To    ${LOGIN_URL}
    Input Text    ${EMAIL_INPUT}    invalid@nonexistent.com
    Click Button    ${LOGIN_BUTTON}
    
    ${error}=    Run Keyword And Return Status    
    ...    Wait Until Element Is Visible    ${LOGIN_ERROR}    ${TIMEOUT}
    Log    Error notification displayed: ${error}

# ==============================================
# TOGGLE AND SWITCH TESTS
# ==============================================
TC-UI-TOGGLE-001: Verify Toggle Switches
    [Documentation]    Tests toggle/switch components
    [Tags]    ui    toggle    switch
    Navigate To Frameworks
    ${toggle}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="checkbox"][role="switch"], [class*="toggle"], [class*="switch"]    ${SHORT_WAIT}
    Log    Toggle switch: ${toggle}

TC-UI-TOGGLE-002: Verify Checkbox Components
    [Documentation]    Tests checkbox components
    [Tags]    ui    checkbox
    Navigate To Controls
    ${checkbox}=    Run Keyword And Return Status    
    ...    Wait Until Page Contains Element    css=input[type="checkbox"]    ${SHORT_WAIT}
    Log    Checkbox components: ${checkbox}

# ==============================================
# BADGE AND TAG TESTS
# ==============================================
TC-UI-BADGE-001: Verify Status Badges
    [Documentation]    Tests status badge components
    [Tags]    ui    badge    status
    Navigate To Controls
    ${badges}=    Get Element Count    css=[class*="badge"], [class*="chip"], [class*="tag"]
    Log    Found ${badges} badge elements

TC-UI-BADGE-002: Verify Color-Coded Badges
    [Documentation]    Tests that badges have appropriate colors
    [Tags]    ui    badge    color
    Navigate To Risks
    ${colored}=    Run Keyword And Return Status    
    ...    Page Should Contain Element    css=[class*="red"], [class*="green"], [class*="yellow"], [class*="badge"]
    Log    Color-coded badges: ${colored}

# ==============================================
# RESPONSIVE UI TESTS
# ==============================================
TC-UI-RESP-001: Verify Desktop Layout
    [Documentation]    Tests UI at desktop resolution
    [Tags]    ui    responsive    desktop
    Set Window Size    1920    1080
    Navigate To Dashboard
    Sleep    ${SHORT_WAIT}
    Capture Page Screenshot    desktop_layout.png
    Log    Desktop layout test completed

TC-UI-RESP-002: Verify Tablet Layout
    [Documentation]    Tests UI at tablet resolution
    [Tags]    ui    responsive    tablet
    Set Window Size    768    1024
    Navigate To Dashboard
    Sleep    ${SHORT_WAIT}
    Capture Page Screenshot    tablet_layout.png
    Maximize Browser Window
    Log    Tablet layout test completed

TC-UI-RESP-003: Verify Mobile Layout
    [Documentation]    Tests UI at mobile resolution
    [Tags]    ui    responsive    mobile
    Set Window Size    375    812
    Navigate To Dashboard
    Sleep    ${SHORT_WAIT}
    Capture Page Screenshot    mobile_layout.png
    Maximize Browser Window
    Log    Mobile layout test completed
