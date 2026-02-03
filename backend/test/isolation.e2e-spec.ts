import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Tenant Isolation (Security)', () => {
    let app: INestApplication;
    const timestamp = Date.now();

    // Organization A: Tesla
    const orgA = {
        name: 'Tesla Inc',
        admin: {
            email: `elon_${timestamp}@tesla.com`,
            password: 'Password@123',
            fullName: 'Elon Musk',
            organizationName: 'Tesla Inc'
        },
        token: ''
    };

    // Organization B: SpaceX
    const orgB = {
        name: 'SpaceX',
        admin: {
            email: `gwynne_${timestamp}@spacex.com`,
            password: 'Password@123',
            fullName: 'Gwynne Shotwell',
            organizationName: 'SpaceX'
        },
        token: ''
    };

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

    it('1. Register Organization A (Tesla)', async () => {
        const res = await request(app.getHttpServer())
            .post('/auth/register')
            .send(orgA.admin)
            .expect(201);

        orgA.token = res.body.accessToken;
        expect(res.body.user.email).toBe(orgA.admin.email);
    });

    it('2. Register Organization B (SpaceX)', async () => {
        const res = await request(app.getHttpServer())
            .post('/auth/register')
            .send(orgB.admin)
            .expect(201);

        orgB.token = res.body.accessToken;
        expect(res.body.user.email).toBe(orgB.admin.email);
    });

    it('3. Org A should see ONLY Org A users', async () => {
        const res = await request(app.getHttpServer())
            .get('/organizations/users')
            .set('Authorization', `Bearer ${orgA.token}`)
            .expect(200);

        // Should see Elon
        const emails = res.body.map((u: any) => u.email);
        expect(emails).toContain(orgA.admin.email);
        // Should NOT see Gwynne
        expect(emails).not.toContain(orgB.admin.email);
    });

    it('4. Org B should see ONLY Org B users', async () => {
        const res = await request(app.getHttpServer())
            .get('/organizations/users')
            .set('Authorization', `Bearer ${orgB.token}`)
            .expect(200);

        // Should see Gwynne
        const emails = res.body.map((u: any) => u.email);
        expect(emails).toContain(orgB.admin.email);
        // Should NOT see Elon
        expect(emails).not.toContain(orgA.admin.email);
    });
});
