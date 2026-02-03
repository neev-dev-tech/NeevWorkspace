*** Variables ***
# ==============================================
# APPLICATION CONFIGURATION
# ==============================================
${BASE_URL}                     http://localhost:3000
${BACKEND_URL}                  http://localhost:3001/api/v1
${BROWSER}                      chrome
${TIMEOUT}                      30s
${IMPLICIT_WAIT}                5s

# ==============================================
# TEST USER CREDENTIALS
# ==============================================
# Org Admin User
${ORG_ADMIN_EMAIL}              admin@acme.com
${ORG_ADMIN_PASSWORD}           password123
${ORG_ADMIN_NAME}               Alice Admin

# Control Owner User
${CONTROL_OWNER_EMAIL}          owner@acme.com
${CONTROL_OWNER_PASSWORD}       password123
${CONTROL_OWNER_NAME}           Bob Owner

# Internal Auditor User
${INTERNAL_AUDITOR_EMAIL}       auditor@internal.com
${INTERNAL_AUDITOR_PASSWORD}    password123
${INTERNAL_AUDITOR_NAME}        Carol Auditor

# External Auditor User
${EXTERNAL_AUDITOR_EMAIL}       auditor@external.com
${EXTERNAL_AUDITOR_PASSWORD}    password123
${EXTERNAL_AUDITOR_NAME}        Dave External

# Read-Only Viewer User
${VIEWER_EMAIL}                 viewer@acme.com
${VIEWER_PASSWORD}              password123
${VIEWER_NAME}                  Eve Viewer

# Signup Test User
${SIGNUP_EMAIL}                 newuser@testcompany.com
${SIGNUP_NAME}                  Test User
${SIGNUP_ORG}                   Test Company Inc

# ==============================================
# ROLE CONSTANTS
# ==============================================
${ROLE_PLATFORM_ADMIN}          PLATFORM_ADMIN
${ROLE_ORG_ADMIN}               ORG_ADMIN
${ROLE_CONTROL_OWNER}           CONTROL_OWNER
${ROLE_INTERNAL_AUDITOR}        INTERNAL_AUDITOR
${ROLE_EXTERNAL_AUDITOR}        EXTERNAL_AUDITOR
${ROLE_READ_ONLY_VIEWER}        READ_ONLY_VIEWER

# ==============================================
# PAGE URLS
# ==============================================
${LOGIN_URL}                    ${BASE_URL}/login
${SIGNUP_URL}                   ${BASE_URL}/signup
${DASHBOARD_URL}                ${BASE_URL}/dashboard
${FRAMEWORKS_URL}               ${BASE_URL}/frameworks
${CONTROLS_URL}                 ${BASE_URL}/controls
${POLICIES_URL}                 ${BASE_URL}/policies
${EVIDENCE_URL}                 ${BASE_URL}/evidence
${RISKS_URL}                    ${BASE_URL}/risks
${AUDITS_URL}                   ${BASE_URL}/audits
${VENDORS_URL}                  ${BASE_URL}/vendors
${INTEGRATIONS_URL}             ${BASE_URL}/integrations
${VAULT_URL}                    ${BASE_URL}/vault
${ORGANIZATION_URL}             ${BASE_URL}/organization
${DPDP_URL}                     ${BASE_URL}/dpdp
${TRUST_URL}                    ${BASE_URL}/trust
${WIZARD_URL}                   ${BASE_URL}/wizard
${CLOUD_URL}                    ${BASE_URL}/cloud
${TESTS_URL}                    ${BASE_URL}/tests

# ==============================================
# ELEMENT SELECTORS - AUTHENTICATION
# ==============================================
${EMAIL_INPUT}                  css=input[name="email"]
${PASSWORD_INPUT}               css=input[name="password"]
${LOGIN_BUTTON}                 css=button[type="submit"]
${SIGNUP_LINK}                  css=a[href="/signup"]
${LOGIN_ERROR}                  css=.bg-red-50
${FULLNAME_INPUT}               css=input[name="fullName"]
${ORGNAME_INPUT}                css=input[name="orgName"]

# ==============================================
# ELEMENT SELECTORS - NAVIGATION
# ==============================================
${SIDEBAR}                      css=aside, nav
${PROFILE_DROPDOWN}             css=[data-testid="user-menu-trigger"]
${SIGNOUT_BUTTON}               xpath=//button[contains(text(), "Sign Out")] | //a[contains(text(), "Sign Out")]

# ==============================================
# ELEMENT SELECTORS - COMMON UI
# ==============================================
${PAGE_TITLE}                   css=h1
${TABLE_CONTAINER}              css=table, [class*="table"]
${MODAL}                        css=[role="dialog"], [class*="modal"]
${MODAL_CLOSE}                  xpath=//*[contains(@class, "modal")]//button[contains(@class, "close")] | //button[@aria-label="Close"] | //button[contains(text(), "Cancel")]
${SUCCESS_TOAST}                css=[class*="success"], [class*="toast"]
${ERROR_TOAST}                  css=[class*="error"], [class*="toast"]
${ADD_BUTTON}                   xpath=//button[contains(text(), "Add")] | //button[contains(text(), "Create")] | //button[contains(text(), "New")] | //button[contains(text(), "Upload")]
${SAVE_BUTTON}                  xpath=//button[contains(text(), "Save")] | //button[contains(text(), "Submit")] | //button[contains(text(), "Create")]
${DELETE_BUTTON}                xpath=//button[contains(text(), "Delete")] | //button[contains(text(), "Remove")]
${EDIT_BUTTON}                  xpath=//button[contains(text(), "Edit")] | //button[contains(text(), "Modify")]
${CANCEL_BUTTON}                xpath=//button[contains(text(), "Cancel")]

# ==============================================
# ELEMENT SELECTORS - DASHBOARD
# ==============================================
${DASHBOARD_METRICS}            css=[class*="metric"], [class*="stat"], [class*="widget"]
${COMPLIANCE_SCORE}             xpath=//*[contains(text(), "Compliance")] | //*[contains(text(), "compliance")]
${RISK_OVERVIEW}                xpath=//*[contains(text(), "Risk")] | //*[contains(text(), "risk")]
${ACTIVITY_LOG}                 xpath=//*[contains(text(), "Activity")] | //*[contains(text(), "Recent")]

# ==============================================
# ELEMENT SELECTORS - FRAMEWORKS
# ==============================================
${FRAMEWORK_CARD}               css=[class*="card"], [class*="framework"]
${FRAMEWORK_NAME_INPUT}         css=input[name="name"]
${FRAMEWORK_DESCRIPTION}        css=textarea[name="description"]

# ==============================================
# ELEMENT SELECTORS - CONTROLS
# ==============================================
${CONTROL_ROW}                  css=tr, [class*="control-item"]
${CONTROL_ID_INPUT}             css=input[name="controlId"]
${CONTROL_TITLE_INPUT}          css=input[name="title"]
${CONTROL_STATUS}               css=select[name="status"]

# ==============================================
# ELEMENT SELECTORS - RISKS
# ==============================================
${RISK_TABLE}                   css=table
${RISK_ID_INPUT}                css=input[name="riskId"]
${RISK_DESC_INPUT}              css=textarea[name="description"]
${RISK_LIKELIHOOD}              css=select[name="likelihood"]
${RISK_IMPACT}                  css=select[name="impact"]

# ==============================================
# ELEMENT SELECTORS - VENDORS
# ==============================================
${VENDOR_TABLE}                 css=table
${VENDOR_NAME_INPUT}            css=input[name="name"]
${VENDOR_CATEGORY_INPUT}        css=input[name="category"]
${VENDOR_RISK_LEVEL}            css=select[name="riskLevel"]

# ==============================================
# WAIT TIMES
# ==============================================
${SHORT_WAIT}                   2s
${MEDIUM_WAIT}                  5s
${LONG_WAIT}                    10s
