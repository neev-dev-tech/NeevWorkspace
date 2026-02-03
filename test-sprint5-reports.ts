#!/usr/bin/env node

/**
 * Sprint 5 Report Generator Tests
 * Tests all 4 report types end-to-end:
 * 1. Executive Summary PDF
 * 2. Audit Report PDF
 * 3. Control Matrix Excel
 * 4. Risk Register PDF
 */

import fs from 'fs';
import path from 'path';

const API_BASE = 'http://localhost:3001/api/v1';
const TEST_ORG_ID = 'test-org-001';
const TEST_USER_ID = 'test-user-001';

// Test user credentials
const TEST_CREDENTIALS = {
  email: 'test@example.com',
  password: 'password123',
};

// Create output directory for test reports
const OUTPUT_DIR = path.join(__dirname, 'test-results-reports');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

let authToken = '';

interface TestResult {
  name: string;
  endpoint: string;
  status: 'pass' | 'fail';
  statusCode?: number;
  fileSize?: number;
  duration: number;
  error?: string;
}

const results: TestResult[] = [];

// Helper function to register a new user
async function registerUser() {
  try {
    console.log('\n👤 Registering test user...');
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: TEST_CREDENTIALS.email,
        password: TEST_CREDENTIALS.password,
        fullName: 'Test User',
        organizationName: 'Test Organization',
      }),
    });

    if (!response.ok) {
      await response.json().catch(() => ({}));
      // If user already exists, that's ok - we'll just login
      if (response.status === 409) {
        console.log(`   ✅ User already exists, proceeding...`);
        return;
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    await response.json();
    console.log(`   ✅ User registered successfully`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`   ❌ Registration error: ${message}`);
    // Don't fail - user might already exist
  }
}

// Helper function to login and get auth token
async function loginAndGetToken() {
  try {
    console.log('\n🔐 Authenticating...');
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(TEST_CREDENTIALS),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const responseBody = await response.json() as { data: { access_token: string } };
    authToken = responseBody.data?.access_token;

    if (!authToken) {
      console.error('Login response:', JSON.stringify(responseBody, null, 2));
      throw new Error('No access token in response');
    }

    console.log(`   ✅ Authentication successful`);
    console.log(`   ✅ Token: ${authToken.substring(0, 20)}...`);

    return authToken;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`   ❌ Authentication failed: ${message}`);
    throw error;
  }
}

// Helper function to make API requests
async function testReport(
  name: string,
  endpoint: string,
  filename: string,
  expectedContentType: string
): Promise<TestResult> {
  const start = Date.now();
  const result: TestResult = {
    name,
    endpoint,
    status: 'fail',
    statusCode: undefined,
    fileSize: undefined,
    duration: 0,
    error: undefined,
  };

  try {
    console.log(`\n📊 Testing: ${name}`);
    console.log(`   Endpoint: GET ${endpoint}`);

    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
      signal: AbortSignal.timeout(15000),
    });

    result.statusCode = response.status;

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${response.statusText}`
      );
    }

    const buffer = await response.arrayBuffer();
    result.fileSize = buffer.byteLength;

    // Verify content type
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes(expectedContentType.split(';')[0])) {
      throw new Error(
        `Wrong content type. Expected ${expectedContentType}, got ${contentType}`
      );
    }

    // Save file to disk
    const filePath = path.join(OUTPUT_DIR, filename);
    fs.writeFileSync(filePath, Buffer.from(buffer));

    result.status = 'pass';
    console.log(`   ✅ Status: ${response.status}`);
    console.log(`   ✅ Content-Type: ${contentType}`);
    console.log(`   ✅ File Size: ${(result.fileSize / 1024).toFixed(2)} KB`);
    console.log(`   ✅ Saved to: ${filePath}`);
  } catch (error) {
    result.status = 'fail';
    result.error = error instanceof Error ? error.message : String(error);
    console.log(`   ❌ Error: ${result.error}`);
  } finally {
    result.duration = Date.now() - start;
  }

  return result;
}

// Run all tests
async function runAllTests() {
  console.log('═'.repeat(60));
  console.log('🚀 Sprint 5 Report Generator Test Suite');
  console.log('═'.repeat(60));
  console.log(`Organization ID: ${TEST_ORG_ID}`);
  console.log(`User ID: ${TEST_USER_ID}`);
  console.log(`Base URL: ${API_BASE}`);
  console.log('═'.repeat(60));

  // Step 1: Register user (if needed)
  try {
    await registerUser();
  } catch (_error) {
    console.error('Warning: Registration had an issue, but continuing...');
  }

  // Step 2: Authenticate
  try {
    await loginAndGetToken();
  } catch (_error) {
    console.error('Fatal: Authentication failed, cannot continue');
    process.exit(1);
  }

  // Test 1: Executive Summary PDF
  results.push(
    await testReport(
      'Executive Summary PDF',
      `/reports/executive-summary/pdf?organizationId=${TEST_ORG_ID}`,
      'executive-summary.pdf',
      'application/pdf'
    )
  );

  // Test 2: Audit Report PDF
  results.push(
    await testReport(
      'Audit Report PDF',
      `/reports/audit-report/pdf?organizationId=${TEST_ORG_ID}`,
      'audit-report.pdf',
      'application/pdf'
    )
  );

  // Test 3: Control Matrix Excel
  results.push(
    await testReport(
      'Control Matrix Excel',
      `/reports/control-matrix/excel?organizationId=${TEST_ORG_ID}`,
      'control-matrix.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
  );

  // Test 4: Risk Register PDF
  results.push(
    await testReport(
      'Risk Register PDF',
      `/reports/risk-register/pdf?organizationId=${TEST_ORG_ID}`,
      'risk-register.pdf',
      'application/pdf'
    )
  );

  // Print summary
  console.log('\n' + '═'.repeat(60));
  console.log('📋 Test Summary');
  console.log('═'.repeat(60));

  let passed = 0;
  let failed = 0;
  let totalTime = 0;

  results.forEach((result) => {
    const status = result.status === 'pass' ? '✅ PASS' : '❌ FAIL';
    const fileSize =
      result.fileSize ? ` (${(result.fileSize / 1024).toFixed(2)} KB)` : '';
    console.log(
      `${status} | ${result.name.padEnd(30)} | ${result.duration}ms${fileSize}`
    );
    if (result.status === 'pass') passed++;
    else failed++;
    totalTime += result.duration;
  });

  console.log('═'.repeat(60));
  console.log(`Total: ${passed} passed, ${failed} failed (${totalTime}ms total)`);
  console.log(`Reports saved to: ${OUTPUT_DIR}`);
  console.log('═'.repeat(60));

  // Return exit code based on failures
  process.exit(failed > 0 ? 1 : 0);
}

// Run the tests
runAllTests().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
