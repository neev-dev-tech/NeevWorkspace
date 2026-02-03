# GRC Platform - Robot Framework Test Suite

Comprehensive end-to-end test suite for the GRC (Governance, Risk, and Compliance) Platform using Robot Framework with SeleniumLibrary.

## 📁 Project Structure

```
robot_tests/
├── resources/
│   ├── common.robot           # Shared keywords and utilities
│   └── variables.robot        # Configuration and element locators
├── tests/
│   ├── authentication/
│   │   └── auth_tests.robot   # Login, logout, signup tests
│   ├── modules/
│   │   ├── dashboard_tests.robot
│   │   ├── frameworks_tests.robot
│   │   ├── controls_tests.robot
│   │   ├── risks_tests.robot
│   │   ├── vendors_tests.robot
│   │   ├── audits_tests.robot
│   │   ├── policies_tests.robot
│   │   ├── evidence_tests.robot
│   │   ├── integrations_tests.robot
│   │   ├── additional_modules_tests.robot
│   │   └── ui_buttons_tests.robot
│   ├── workflows/
│   │   └── workflow_tests.robot
│   └── roles/
│       └── rbac_tests.robot   # Role-based access control tests
├── results/                    # Test results and reports (generated)
├── requirements.txt           # Python dependencies
├── run_tests.sh              # Test runner script
└── README.md                 # This file
```

## 🚀 Getting Started

### Prerequisites

1. **Python 3.8+** installed
2. **Chrome browser** installed
3. **ChromeDriver** matching your Chrome version

### Installation

```bash
# Navigate to the robot_tests directory
cd robot_tests

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install ChromeDriver (using webdriver-manager)
pip install webdriver-manager
```

### Running Tests

#### Using the Test Runner Script

```bash
# Make the script executable
chmod +x run_tests.sh

# Run all tests
./run_tests.sh --all

# Run specific test suites
./run_tests.sh --auth          # Authentication tests
./run_tests.sh --modules       # Module tests
./run_tests.sh --workflows     # Workflow tests
./run_tests.sh --roles         # Role-based access tests

# Run with filters
./run_tests.sh --smoke         # Smoke tests only
./run_tests.sh --critical      # Critical tests only
./run_tests.sh --tag dashboard # Tests with 'dashboard' tag

# Run in headless mode (for CI/CD)
./run_tests.sh --all --headless

# Run in parallel (faster, requires pabot)
./run_tests.sh --all --parallel
```

#### Using Robot Framework Directly

```bash
# Run all tests
robot --outputdir results tests/

# Run specific test file
robot --outputdir results tests/authentication/auth_tests.robot

# Run tests with specific tag
robot --outputdir results --include smoke tests/

# Run tests excluding certain tags
robot --outputdir results --exclude negative tests/

# Run with verbose output
robot --outputdir results --loglevel DEBUG tests/
```

## 📋 Test Categories

### Authentication Tests (20+ test cases)
- Login functionality (valid/invalid credentials)
- Logout functionality
- Signup and registration
- Session management
- Cookie handling
- Security tests

### Module Tests (150+ test cases)
- **Dashboard**: Widgets, metrics, navigation
- **Frameworks**: Listing, creation, details, status
- **Controls**: CRUD operations, status management, ownership
- **Risks**: Risk register, assessment, mitigation
- **Vendors**: Vendor management, risk assessment
- **Audits**: Internal/External audits, findings
- **Policies**: Policy management, versioning
- **Evidence**: Upload, review, approval workflow
- **Integrations**: Third-party connections
- **Additional**: Vault, Organization, DPDP, Trust Center, etc.
- **UI/Buttons**: All interactive elements

### Workflow Tests (25+ test cases)
- Evidence submission workflow
- Control lifecycle workflow
- Audit workflow (internal/external)
- Risk management workflow
- Vendor onboarding workflow
- Policy approval workflow
- End-to-end compliance cycle

### Role-Based Access Tests (30+ test cases)
- Org Admin permissions
- Control Owner permissions
- Internal Auditor permissions
- External Auditor permissions
- Read-Only Viewer permissions
- Permission comparisons
- Unauthorized access tests

## 🏷️ Test Tags

Use tags to run specific subsets of tests:

| Tag | Description |
|-----|-------------|
| `smoke` | Quick sanity tests |
| `critical` | Must-pass tests |
| `authentication` | Login/logout tests |
| `dashboard` | Dashboard tests |
| `frameworks` | Framework tests |
| `controls` | Control tests |
| `risks` | Risk tests |
| `vendors` | Vendor tests |
| `audits` | Audit tests |
| `policies` | Policy tests |
| `evidence` | Evidence tests |
| `integrations` | Integration tests |
| `workflow` | Workflow tests |
| `roles` | RBAC tests |
| `ui` | UI element tests |
| `buttons` | Button tests |
| `navigation` | Navigation tests |
| `negative` | Negative test cases |

## 📊 Test Reports

After running tests, reports are generated in the `results/` directory:

- `output.xml` - Full test results in XML format
- `log.html` - Detailed log with screenshots
- `report.html` - Summary report

Open `report.html` in a browser to view the interactive test report.

## ⚙️ Configuration

### Variables (resources/variables.robot)

Update these variables before running tests:

```robot
# Application URLs
${BASE_URL}           http://localhost:3000
${BACKEND_URL}        http://localhost:3001/api/v1

# Test Users
${ORG_ADMIN_EMAIL}    admin@acme.com
${ORG_ADMIN_PASSWORD} password123
```

### Browser Configuration

The default browser is Chrome. To use a different browser:

```bash
robot --variable BROWSER:firefox tests/
```

### Timeout Configuration

Adjust timeouts in `variables.robot`:

```robot
${TIMEOUT}            15s     # Element wait timeout
${IMPLICIT_WAIT}      5s      # Implicit wait
${SHORT_WAIT}         2s      # Short delays
${MEDIUM_WAIT}        5s      # Medium delays
```

## 🔧 CI/CD Integration

### GitHub Actions Example

```yaml
name: Robot Framework Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.10'
      
      - name: Install Chrome
        run: |
          sudo apt-get update
          sudo apt-get install -y chromium-browser
      
      - name: Install dependencies
        run: |
          cd robot_tests
          pip install -r requirements.txt
      
      - name: Run tests
        run: |
          cd robot_tests
          robot --outputdir results --variable BROWSER:headlesschrome tests/
      
      - name: Upload results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: robot-results
          path: robot_tests/results/
```

## 🐛 Troubleshooting

### Common Issues

1. **ChromeDriver version mismatch**
   ```bash
   pip install webdriver-manager
   ```

2. **Element not found errors**
   - Increase `${TIMEOUT}` value
   - Check if selectors are still valid

3. **Browser doesn't start**
   - Ensure Chrome is installed
   - Check ChromeDriver path

4. **Tests fail on CI/CD**
   - Use headless mode: `--variable BROWSER:headlesschrome`
   - Add `--no-sandbox` argument for Chrome

## 📝 Writing New Tests

### Test Case Template

```robot
*** Test Cases ***
TC-XXX-001: Descriptive Test Name
    [Documentation]    Clear description of what this test verifies
    [Tags]    module    category    priority
    # Setup
    Navigate To Module
    # Action
    Click Some Button
    # Verification
    Page Should Contain    Expected Result
```

### Naming Conventions

- Test files: `module_tests.robot`
- Test cases: `TC-MODULE-NNN: Description`
- Keywords: `Verb Noun Phrase`
- Variables: `${SCREAMING_SNAKE_CASE}`

## 📄 License

This test suite is part of the GRC Platform project.
