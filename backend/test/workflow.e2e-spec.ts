import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Workflow Enforcement (State Machine)', () => {
    let app: INestApplication;
    const timestamp = Date.now();
    let adminToken: string;
    let ownerToken: string;
    let auditorToken: string;
    let frameworkId: string;
    let controlId: string;
    let evidenceId: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        // 1. Register Admin (Tesla)
        const adminRes = await request(app.getHttpServer())
            .post('/auth/register')
            .send({
                email: `workflow_admin_${timestamp}@grc.com`,
                password: 'Password@123',
                fullName: 'Workflow Admin',
                organizationName: 'Workflow Corp',
            });
        adminToken = adminRes.body.accessToken;

        // 2. Create Control Owner
        await request(app.getHttpServer())
            .post('/organizations/users')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                email: `owner_${timestamp}@grc.com`,
                password: 'Password@123',
                fullName: 'Control Owner',
                role: 'CONTROL_OWNER'
            });

        const ownerLogin = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: `owner_${timestamp}@grc.com`, password: 'Password@123' });
        ownerToken = ownerLogin.body.accessToken;

        // 3. Create Internal Auditor
        await request(app.getHttpServer())
            .post('/organizations/users')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                email: `auditor_${timestamp}@grc.com`,
                password: 'Password@123',
                fullName: 'Internal Auditor',
                role: 'INTERNAL_AUDITOR'
            });

        const auditorLogin = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: `auditor_${timestamp}@grc.com`, password: 'Password@123' });
        auditorToken = auditorLogin.body.accessToken;

        // 4. Create Framework and Control
        const fwRes = await request(app.getHttpServer())
            .post('/frameworks')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Workflow FW', version: '1.0' });
        frameworkId = fwRes.body.id;

        const ctrlRes = await request(app.getHttpServer())
            .post('/controls')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                controlCode: `WF-${timestamp}`,
                title: 'WF Control',
                description: 'WF Desc',
                frameworkId: frameworkId
            });
        controlId = ctrlRes.body.id;
    });

    afterAll(async () => {
        await app.close();
    });

    it('1. Control Owner uploads evidence (Status should be SUBMITTED)', async () => {
        const res = await request(app.getHttpServer())
            .post('/evidence')
            .set('Authorization', `Bearer ${ownerToken}`)
            .send({
                title: 'Test Evidence',
                fileUrl: 'http://test.com/file.pdf',
                fileHash: 'sha256-abc',
                controlId: controlId,
                status: 'INTERNAL_APPROVED' // Malicious attempt to bypass workflow
            })
            .expect(201);

        evidenceId = res.body.id;
        // Verify it ignored the status in the DTO
        expect(res.body.status).toBe('SUBMITTED');
    });

    it('2. Control Owner tries to approve their own evidence (Should Fail)', async () => {
        await request(app.getHttpServer())
            .patch(`/evidence/${evidenceId}/status`)
            .set('Authorization', `Bearer ${ownerToken}`)
            .send({ status: 'INTERNAL_APPROVED' })
            .expect(403); // Forbidden access
    });

    it('3. Internal Auditor tries to set External status (Should Fail)', async () => {
        await request(app.getHttpServer())
            .patch(`/evidence/${evidenceId}/status`)
            .set('Authorization', `Bearer ${auditorToken}`)
            .send({ status: 'EXTERNAL_ACCEPTED' })
            .expect(403);
    });

    it('4. Internal Auditor approves evidence (Should Pass)', async () => {
        const res = await request(app.getHttpServer())
            .patch(`/evidence/${evidenceId}/status`)
            .set('Authorization', `Bearer ${auditorToken}`)
            .send({ status: 'INTERNAL_APPROVED' })
            .expect(200);

        expect(res.body.status).toBe('INTERNAL_APPROVED');
    });
});
