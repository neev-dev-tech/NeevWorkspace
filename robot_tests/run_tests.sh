#!/bin/bash

# ==============================================
# GRC Platform Robot Framework Test Runner
# ==============================================

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
RESULTS_DIR="$BASE_DIR/results"
TESTS_DIR="$BASE_DIR/tests"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Create results directory if it doesn't exist
mkdir -p "$RESULTS_DIR"

# Print header
echo -e "${BLUE}=============================================="
echo "  GRC Platform - Robot Framework Test Suite  "
echo "=============================================="
echo -e "${NC}"

# Check if Robot Framework is installed
if ! command -v robot &> /dev/null; then
    echo -e "${RED}Robot Framework is not installed!${NC}"
    echo "Please install it with: pip install -r requirements.txt"
    exit 1
fi

# Parse command line arguments
TEST_TYPE=""
TAGS=""
PARALLEL=false
HEADLESS=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --all)
            TEST_TYPE="all"
            shift
            ;;
        --auth)
            TEST_TYPE="authentication"
            shift
            ;;
        --modules)
            TEST_TYPE="modules"
            shift
            ;;
        --workflows)
            TEST_TYPE="workflows"
            shift
            ;;
        --roles)
            TEST_TYPE="roles"
            shift
            ;;
        --smoke)
            TAGS="smoke"
            shift
            ;;
        --critical)
            TAGS="critical"
            shift
            ;;
        --tag)
            TAGS="$2"
            shift 2
            ;;
        --parallel)
            PARALLEL=true
            shift
            ;;
        --headless)
            HEADLESS=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Test Selection:"
            echo "  --all          Run all tests"
            echo "  --auth         Run authentication tests only"
            echo "  --modules      Run module tests only"
            echo "  --workflows    Run workflow tests only"
            echo "  --roles        Run role-based access tests only"
            echo ""
            echo "Tag Filters:"
            echo "  --smoke        Run smoke tests only"
            echo "  --critical     Run critical tests only"
            echo "  --tag TAG      Run tests with specific tag"
            echo ""
            echo "Options:"
            echo "  --parallel     Run tests in parallel (requires pabot)"
            echo "  --headless     Run in headless browser mode"
            echo "  -h, --help     Show this help message"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

# Set default test type
if [ -z "$TEST_TYPE" ]; then
    TEST_TYPE="all"
fi

# Build test path
case $TEST_TYPE in
    all)
        TEST_PATH="$TESTS_DIR"
        ;;
    authentication)
        TEST_PATH="$TESTS_DIR/authentication"
        ;;
    modules)
        TEST_PATH="$TESTS_DIR/modules"
        ;;
    workflows)
        TEST_PATH="$TESTS_DIR/workflows"
        ;;
    roles)
        TEST_PATH="$TESTS_DIR/roles"
        ;;
esac

# Build robot command
ROBOT_CMD="robot"
ROBOT_ARGS="--outputdir $RESULTS_DIR"
ROBOT_ARGS="$ROBOT_ARGS --timestampoutputs"
ROBOT_ARGS="$ROBOT_ARGS --loglevel INFO"

# Add tag filter if specified
if [ -n "$TAGS" ]; then
    ROBOT_ARGS="$ROBOT_ARGS --include $TAGS"
fi

# Add headless variable if needed
if [ "$HEADLESS" = true ]; then
    ROBOT_ARGS="$ROBOT_ARGS --variable HEADLESS:true"
fi

# Use pabot for parallel execution if requested
if [ "$PARALLEL" = true ]; then
    if command -v pabot &> /dev/null; then
        ROBOT_CMD="pabot --processes 4"
    else
        echo -e "${YELLOW}Warning: pabot not installed, running sequentially${NC}"
    fi
fi

echo -e "${GREEN}Running tests: $TEST_TYPE${NC}"
echo "Test path: $TEST_PATH"
[ -n "$TAGS" ] && echo "Tags: $TAGS"
echo ""

# Run tests
$ROBOT_CMD $ROBOT_ARGS "$TEST_PATH"
EXIT_CODE=$?

# Print summary
echo ""
echo -e "${BLUE}=============================================="
echo "              Test Execution Complete         "
echo "=============================================="
echo -e "${NC}"
echo "Results saved to: $RESULTS_DIR"
echo ""

# Check result
if [ $EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}All tests PASSED!${NC}"
else
    echo -e "${RED}Some tests FAILED. Check the report for details.${NC}"
fi

exit $EXIT_CODE
