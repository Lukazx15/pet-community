import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { createHash } from 'crypto';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { MailService } from '../src/mail/mail.service';

describe('App & Pets Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const sentTokens: string[] = [];

  const adminUsername = 'admin';
  const userUsername = `user-${Date.now()}`;
  const adminEmail = `admin-${Date.now()}@example.com`;
  const userEmail = `${userUsername}@example.com`;
  let adminToken: string;
  let userToken: string;
  let petId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailService)
      .useValue({
        getFrontendUrl: () => 'http://localhost:5173',
        sendVerificationEmail: (_to: string, token: string) => {
          sentTokens.push(token);
          return Promise.resolve();
        },
        sendPetConfirmationEmail: () => Promise.resolve(),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.user.deleteMany({
      where: { username: { in: [adminUsername, userUsername] } },
    });
  });

  afterAll(async () => {
    if (petId) {
      await prisma.pet.deleteMany({ where: { id: petId } });
    }
    await prisma.user.deleteMany({
      where: { username: { in: [adminUsername, userUsername] } },
    });
    await app.close();
  });

  it('should register users as pending verification (no JWT)', async () => {
    const adminRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        username: adminUsername,
        email: adminEmail,
        password: 'password123',
        displayName: 'Test Admin',
      })
      .expect(201);

    const adminBody = adminRes.body as {
      requiresVerification?: boolean;
      access_token?: string;
    };
    expect(adminBody.requiresVerification).toBe(true);
    expect(adminBody.access_token).toBeUndefined();

    const userRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        username: userUsername,
        email: userEmail,
        password: 'password123',
        displayName: 'Test User',
      })
      .expect(201);

    const userBody = userRes.body as { requiresVerification?: boolean };
    expect(userBody.requiresVerification).toBe(true);
    expect(sentTokens.length).toBeGreaterThanOrEqual(2);
  });

  it('should reject login before email verification', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: userUsername,
        password: 'password123',
      })
      .expect(401);
  });

  it('should verify emails and allow login', async () => {
    // Verify both users using stored token hashes from DB as fallback order
    const tokens = await prisma.emailVerificationToken.findMany({
      where: {
        user: { username: { in: [adminUsername, userUsername] } },
      },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });

    for (const record of tokens) {
      const matching = sentTokens.find(
        (raw) =>
          createHash('sha256').update(raw).digest('hex') === record.tokenHash,
      );
      expect(matching).toBeDefined();
      await request(app.getHttpServer())
        .post('/auth/verify-email')
        .send({ token: matching })
        .expect(200);
    }

    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: adminUsername,
        password: 'password123',
      })
      .expect(200);

    const adminLoginBody = adminLogin.body as {
      access_token: string;
      user: { role: string };
    };
    expect(adminLoginBody.user.role).toBe('admin');
    adminToken = adminLoginBody.access_token;

    const userLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: userUsername,
        password: 'password123',
      })
      .expect(200);

    const userLoginBody = userLogin.body as {
      access_token: string;
      user: { role: string };
    };
    expect(userLoginBody.user.role).toBe('user');
    userToken = userLoginBody.access_token;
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
        locationUrl: 'https://maps.google.com/?q=test',
      })
      .expect(201);

    const petBody = res.body as { id: string; locationUrl?: string };
    expect(petBody.id).toBeDefined();
    expect(petBody.locationUrl).toBe('https://maps.google.com/?q=test');
    petId = petBody.id;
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

    const updated = res.body as { petName: string };
    expect(updated.petName).toBe('Admin Updated E2E Pet');
  });

  it('should allow admin to delete the pet information', async () => {
    await request(app.getHttpServer())
      .delete(`/pets/${petId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer()).get(`/pets/${petId}`).expect(404);
  });
});
