import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AppController (e2e)', () => {
    let app: INestApplication;
    const timestamp = Date.now();
    const testUser = {
        email: `api_test_${timestamp}@grc.com`,
        password: 'Password@123',
        fullName: 'API Test User',
        organizationName: `API Test Org ${timestamp}`,
    };
    let accessToken: string;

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

    it('/auth/register (POST) - should register a new organization', () => {
        return request(app.getHttpServer())
            .post('/auth/register')
            .send(testUser)
            .expect(201)
            .expect((res) => {
                expect(res.body.accessToken).toBeDefined();
                expect(res.body.user.email).toEqual(testUser.email);
                accessToken = res.body.accessToken;
            });
    });

    it('/auth/login (POST) - should login and return token', () => {
        return request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password,
            })
            .expect(200)
            .expect((res) => {
                expect(res.body.accessToken).toBeDefined();
            });
    });

    it('/auth/login (POST) - should fail with wrong password', () => {
        return request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: testUser.email,
                password: 'WrongPassword',
            })
            .expect(401);
    });

    // Protected Route Test
    it('/organizations/users (GET) - should verify access to protected route', () => {
        return request(app.getHttpServer())
            .get('/organizations/users')
            .set('Authorization', `Bearer ${accessToken}`)
            .expect(200);
    });
});
