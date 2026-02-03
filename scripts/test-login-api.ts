import fetch from 'node-fetch';

async function testLogin() {
    console.log('Testing Login API...');
    try {
        const response = await fetch('http://localhost:3000/api/v1/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@acme.com' })
        });

        const data = await response.json();
        console.log(`Status: ${response.status}`);
        console.log('Response:', JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('Login Failed:', e);
    }
}

testLogin();
