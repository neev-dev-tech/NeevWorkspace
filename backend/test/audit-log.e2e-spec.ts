import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Audit Trail Traceability', () => {
    let app: INestApplication;
    const timestamp = Date.now();

    const adminUser = {
        email: `auditor_${timestamp}@grc-log.com`,
        password: 'Password@123',
        fullName: 'Audit Logger',
        organizationName: 'Log Corp',
    };
    let adminToken: string;
    let userId: string;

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

    // 1. Setup
    it('Setup: Register Admin', async () => {
        const res = await request(app.getHttpServer())
            .post('/auth/register')
            .send(adminUser)
            .expect(201);
        adminToken = res.body.accessToken;
    });

    // 2. Perform Action (Create User)
    it('Action: Create a new User', async () => {
        const res = await request(app.getHttpServer())
            .post('/organizations/users')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                email: `newuser_${timestamp}@grc-log.com`,
                password: 'Password@123',
                fullName: 'New User Logged',
                role: 'INTERNAL_AUDITOR'
            })
            .expect(201);

        userId = res.body.id;
    });

    // 3. Verify Log (The "Traceability" Test)
    it('Verification: Should have an audit log entry', async () => {
        const res = await request(app.getHttpServer())
            .get('/audit-logs')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);

        const logs = res.body;
        expect(Array.isArray(logs)).toBe(true);
        expect(logs.length).toBeGreaterThan(0);

        // Find our specific log
        const createLog = logs.find((log: any) => log.entity === 'User' && log.action === 'USER_CREATE' && log.entityId === userId);

        expect(createLog).toBeDefined();
        // Since getByActor calls with include actor, we might not see metadata in the response depending on prisma selection in service.
        // Let's check what we see. But definitely entityId and action should match.
    });
});
