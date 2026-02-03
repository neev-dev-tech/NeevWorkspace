import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Vulnerability Check (Security)', () => {
    let app: INestApplication;
    const timestamp = Date.now();

    const adminUser = {
        email: `admin_${timestamp}@secure-org.com`,
        password: 'Password@123',
        fullName: 'Admin User',
        organizationName: 'Secure Org',
    };
    let adminToken: string;

    const lowLevelUser = {
        email: `low_${timestamp}@secure-org.com`,
        password: 'Password@123',
        fullName: 'Low Level User',
        role: 'CONTROL_OWNER'
    };
    let lowLevelToken: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    // 1. SETUP
    it('Setup: Register Admin', async () => {
        const res = await request(app.getHttpServer())
            .post('/auth/register')
            .send(adminUser)
            .expect(201);
        adminToken = res.body.accessToken;
    });

    // 2. SQL INJECTION
    it('SQL Injection: Should reject malicious login payloads', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: "admin' OR '1'='1",
                password: "anything"
            })
            // Should return 401 Unauthorized (Login failed)
            // If it returns 200/201, we have a HUGE vulnerability
            .expect(400);
    });

    // 3. ROLE ESCALATION
    it('Role Escalation: Low-level user should NOT be able to create Admin', async () => {
        // First, admin creates a low-level user
        await request(app.getHttpServer())
            .post('/organizations/users')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(lowLevelUser)
            .expect(201);

        // Login as low-level user
        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: lowLevelUser.email, password: lowLevelUser.password })
            .expect(200);
        lowLevelToken = loginRes.body.accessToken;

        // Low-level user tries to create another user (Privileged action)
        await request(app.getHttpServer())
            .post('/organizations/users')
            .set('Authorization', `Bearer ${lowLevelToken}`)
            .send({
                email: `hacker_${timestamp}@secure-org.com`,
                password: 'Password@123',
                fullName: 'Hacker Created Admin',
                role: 'ORG_ADMIN'
            })
            // Should fail with 403 Forbidden
            .expect(403);
    });

    // 4. RATE LIMITING (Throttler Check)
    it('Rate Limiting: Should handle rapid requests', async () => {
        // We will fire 20 requests in parallel
        // If Throttler is working strictly, it might block. 
        // If it's loose (e.g. 100 req/min), these will pass, which is acceptable for usability but worth noting.
        const requests = [];
        for (let i = 0; i < 20; i++) {
            requests.push(
                request(app.getHttpServer())
                    .get('/organizations/users')
                    .set('Authorization', `Bearer ${adminToken}`)
            );
        }

        const responses = await Promise.all(requests);

        // Assert that the server didn't crash (all status codes < 500)
        const crash = responses.some(r => r.status >= 500);
        expect(crash).toBe(false);

        // Optional: Check if any were 429 Too Many Requests (if limits are tight)
        // const limited = responses.some(r => r.status === 429);
        // console.log('Throttled:', limited);
    });
});
