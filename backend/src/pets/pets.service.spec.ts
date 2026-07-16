import { PetsService } from './pets.service';
import { IPetsRepository } from './interfaces/pets.repository.interface';
import { IStorageService } from './interfaces/storage.service.interface';
import { IUsersRepository } from '../auth/interfaces/users.repository.interface';
import { MailService } from '../mail/mail.service';
import { Role } from '@prisma/client';

describe('PetsService', () => {
  let service: PetsService;
  let petsRepository: jest.Mocked<IPetsRepository>;
  let storageService: jest.Mocked<IStorageService>;
  let usersRepository: jest.Mocked<Pick<IUsersRepository, 'findById'>>;
  let mailService: jest.Mocked<
    Pick<MailService, 'sendPetConfirmationEmail' | 'getFrontendUrl'>
  >;

  const createdPet = {
    id: 'pet-1',
    petName: 'Buddy',
    petType: 'สุนัข',
    ownerName: 'Alice',
    zone: 'A',
    phone: '0812345678',
    description: 'Friendly',
    imageUrl: 'https://example.com/buddy.jpg',
    locationUrl: 'https://maps.example.com/1',
    userId: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    petsRepository = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockResolvedValue(createdPet),
      update: jest.fn(),
      remove: jest.fn(),
    };

    storageService = {
      uploadImage: jest.fn(),
    };

    usersRepository = {
      findById: jest.fn(),
    };

    mailService = {
      sendPetConfirmationEmail: jest.fn().mockResolvedValue(undefined),
      getFrontendUrl: jest.fn().mockReturnValue('http://localhost:5173'),
    };

    service = new PetsService(
      petsRepository,
      storageService,
      usersRepository as unknown as IUsersRepository,
      mailService as unknown as MailService,
    );
  });

  it('persists locationUrl and sends confirmation email for verified users', async () => {
    usersRepository.findById.mockResolvedValue({
      id: 'user-1',
      username: 'alice',
      email: 'alice@example.com',
      password: 'hash',
      displayName: 'Alice',
      role: Role.user,
      emailVerifiedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.create(
      {
        petName: 'Buddy',
        petType: 'สุนัข',
        ownerName: 'Alice',
        zone: 'A',
        phone: '0812345678',
        description: 'Friendly',
        locationUrl: 'https://maps.example.com/1',
      },
      undefined,
      'user-1',
    );

    expect(result.id).toBe('pet-1');
    expect(petsRepository.create.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({
        locationUrl: 'https://maps.example.com/1',
        userId: 'user-1',
      }),
    );
    expect(mailService.sendPetConfirmationEmail.mock.calls[0]?.[0]).toBe(
      'alice@example.com',
    );
    expect(mailService.sendPetConfirmationEmail.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        petName: 'Buddy',
        detailUrl: 'http://localhost:5173/pets/pet-1',
      }),
    );
  });

  it('still returns the pet when email delivery fails', async () => {
    usersRepository.findById.mockResolvedValue({
      id: 'user-1',
      username: 'alice',
      email: 'alice@example.com',
      password: 'hash',
      displayName: 'Alice',
      role: Role.user,
      emailVerifiedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    mailService.sendPetConfirmationEmail.mockRejectedValue(
      new Error('Resend down'),
    );

    const result = await service.create(
      {
        petName: 'Buddy',
        petType: 'สุนัข',
        ownerName: 'Alice',
        zone: 'A',
        phone: '0812345678',
      },
      undefined,
      'user-1',
    );

    expect(result.id).toBe('pet-1');
  });

  it('skips email for unverified or legacy users', async () => {
    usersRepository.findById.mockResolvedValue({
      id: 'user-1',
      username: 'legacy',
      email: null,
      password: 'hash',
      displayName: 'Legacy',
      role: Role.user,
      emailVerifiedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await service.create(
      {
        petName: 'Buddy',
        petType: 'สุนัข',
        ownerName: 'Legacy',
        zone: 'A',
        phone: '0812345678',
      },
      undefined,
      'user-1',
    );

    expect(mailService.sendPetConfirmationEmail.mock.calls.length).toBe(0);
  });
});
