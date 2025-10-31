import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('API Endpoints (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('AppController', () => {
    it('GET /api should return Hello World', () => {
      return request(app.getHttpServer())
        .get('/api')
        .expect(200)
        .expect('Hello World!');
    });
  });

  describe('UsersController', () => {
    let createdUserId: number;

    it('GET /api/users should return all users', () => {
      return request(app.getHttpServer())
        .get('/api/users')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
          expect(response.body.length).toBeGreaterThan(0);
        });
    });

    it('GET /api/users?role=INTERN should return filtered users', () => {
      return request(app.getHttpServer())
        .get('/api/users?role=INTERN')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
          response.body.forEach((user) => {
            expect(user.role).toBe('INTERN');
          });
        });
    });

    it('GET /api/users/:id should return a single user', () => {
      return request(app.getHttpServer())
        .get('/api/users/1')
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('id', 1);
          expect(response.body).toHaveProperty('name');
          expect(response.body).toHaveProperty('email');
          expect(response.body).toHaveProperty('role');
        });
    });

    it('GET /api/users/:id should return 404 for non-existent user', () => {
      return request(app.getHttpServer()).get('/api/users/999').expect(404);
    });

    it('POST /api/users should create a new user', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          role: 'ENGINEER',
        })
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body.name).toBe('Test User');
          expect(response.body.email).toBe('test@example.com');
          expect(response.body.role).toBe('ENGINEER');
          createdUserId = response.body.id;
        });
    });

    it('POST /api/users should fail with invalid data', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          name: '',
          email: 'invalid-email',
          role: 'INVALID_ROLE',
        })
        .expect(400);
    });

    it('PATCH /api/users/:id should update a user', () => {
      return request(app.getHttpServer())
        .patch('/api/users/2')
        .send({
          name: 'Updated Name',
        })
        .expect(200)
        .then((response) => {
          expect(response.body.name).toBe('Updated Name');
          expect(response.body.id).toBe(2);
        });
    });

    it('DELETE /api/users/:id should delete a user', () => {
      return request(app.getHttpServer())
        .delete(`/api/users/${createdUserId}`)
        .expect(200)
        .then((response) => {
          expect(response.body.id).toBe(createdUserId);
        });
    });

    it('DELETE /api/users/:id should return 404 for non-existent user', () => {
      return request(app.getHttpServer()).delete('/api/users/999').expect(404);
    });
  });
});
