import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('App & Pets Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const adminUsername = 'admin';
  const userUsername = `user-${Date.now()}`;
  let adminToken: string;
  let userToken: string;
  let petId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    // Cleanup any existing test users to ensure clean registration
    await prisma.user.deleteMany({ where: { username: { in: [adminUsername, userUsername] } } });
  });

  afterAll(async () => {
    // Cleanup test data
    if (petId) {
      await prisma.pet.deleteMany({ where: { id: petId } });
    }
    await prisma.user.deleteMany({ where: { username: { in: [adminUsername, userUsername] } } });
    await app.close();
  });

  it('should register admin user and regular user', async () => {
    // Register Admin
    const adminRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        username: adminUsername,
        password: 'password123',
        displayName: 'Test Admin',
      })
      .expect(201);

    expect(adminRes.body.user.role).toBe('admin');
    adminToken = adminRes.body.access_token;

    // Register Regular User
    const userRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        username: userUsername,
        password: 'password123',
        displayName: 'Test User',
      })
      .expect(201);

    expect(userRes.body.user.role).toBe('user');
    userToken = userRes.body.access_token;
  });

  it('should create pet successfully as user', async () => {
    const res = await request(app.getHttpServer())
      .post('/pets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        petName: 'E2E Tester Pet',
        petType: 'สุนัข',
        ownerName: 'Test User',
        zone: 'E2E Zone',
        phone: '0999999999',
        description: 'Test Description',
      })
      .expect(201);

    expect(res.body.id).toBeDefined();
    petId = res.body.id;
  });

  it('should forbid regular user from editing the pet information', async () => {
    await request(app.getHttpServer())
      .patch(`/pets/${petId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        petName: 'Updated E2E Pet Name',
      })
      .expect(403);
  });

  it('should forbid regular user from deleting the pet information', async () => {
    await request(app.getHttpServer())
      .delete(`/pets/${petId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
  });

  it('should allow admin to edit the pet information', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/pets/${petId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        petName: 'Admin Updated E2E Pet',
      })
      .expect(200);

    expect(res.body.petName).toBe('Admin Updated E2E Pet');
  });

  it('should allow admin to delete the pet information', async () => {
    await request(app.getHttpServer())
      .delete(`/pets/${petId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Confirm it's gone
    await request(app.getHttpServer())
      .get(`/pets/${petId}`)
      .expect(404);
  });
});
