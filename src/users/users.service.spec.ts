import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all users when no role filter is provided', () => {
      const users = service.findAll();
      expect(users).toHaveLength(5);
      expect(users[0]).toHaveProperty('id');
      expect(users[0]).toHaveProperty('name');
      expect(users[0]).toHaveProperty('email');
      expect(users[0]).toHaveProperty('role');
    });

    it('should return users filtered by INTERN role', () => {
      const users = service.findAll('INTERN');
      expect(users).toHaveLength(2);
      users.forEach((user) => {
        expect(user.role).toBe('INTERN');
      });
    });

    it('should return users filtered by ENGINEER role', () => {
      const users = service.findAll('ENGINEER');
      expect(users).toHaveLength(2);
      users.forEach((user) => {
        expect(user.role).toBe('ENGINEER');
      });
    });

    it('should return users filtered by ADMIN role', () => {
      const users = service.findAll('ADMIN');
      expect(users).toHaveLength(1);
      expect(users[0].role).toBe('ADMIN');
    });

    it('should throw NotFoundException when no users match the role', () => {
      service['users'] = [];
      expect(() => service.findAll('ADMIN')).toThrow(NotFoundException);
      expect(() => service.findAll('ADMIN')).toThrow('User Role Not Found');
    });
  });

  describe('findOne', () => {
    it('should return a user by id', () => {
      const user = service.findOne(1);
      expect(user).toBeDefined();
      expect(user.id).toBe(1);
      expect(user.name).toBe('Leanne Graham');
    });

    it('should throw NotFoundException when user does not exist', () => {
      expect(() => service.findOne(999)).toThrow(NotFoundException);
      expect(() => service.findOne(999)).toThrow('User Not Found');
    });
  });

  describe('create', () => {
    it('should create a new user', () => {
      const createUserDto = {
        name: 'Test User',
        email: 'test@example.com',
        role: 'ENGINEER' as const,
      };
      const newUser = service.create(createUserDto);
      expect(newUser).toBeDefined();
      expect(newUser.id).toBe(6);
      expect(newUser.name).toBe('Test User');
      expect(newUser.email).toBe('test@example.com');
      expect(newUser.role).toBe('ENGINEER');
    });

    it('should assign an incremented id to new users', () => {
      const firstUser = service.create({
        name: 'User 1',
        email: 'user1@example.com',
        role: 'INTERN',
      });
      const secondUser = service.create({
        name: 'User 2',
        email: 'user2@example.com',
        role: 'ADMIN',
      });
      expect(secondUser.id).toBe(firstUser.id + 1);
    });
  });

  describe('update', () => {
    it('should update an existing user', () => {
      const updateUserDto = {
        name: 'Updated Name',
        email: 'updated@example.com',
      };
      const updatedUser = service.update(1, updateUserDto);
      expect(updatedUser.id).toBe(1);
      expect(updatedUser.name).toBe('Updated Name');
      expect(updatedUser.email).toBe('updated@example.com');
    });

    it('should partially update user properties', () => {
      const originalUser = service.findOne(2);
      const updateUserDto = { name: 'New Name' };
      const updatedUser = service.update(2, updateUserDto);
      expect(updatedUser.name).toBe('New Name');
      expect(updatedUser.email).toBe(originalUser.email);
      expect(updatedUser.role).toBe(originalUser.role);
    });

    it('should throw NotFoundException when updating non-existent user', () => {
      expect(() => service.update(999, { name: 'Test' })).toThrow(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('should delete a user and return the deleted user', () => {
      const deletedUser = service.delete(1);
      expect(deletedUser.id).toBe(1);
      expect(() => service.findOne(1)).toThrow(NotFoundException);
    });

    it('should throw NotFoundException when deleting non-existent user', () => {
      expect(() => service.delete(999)).toThrow(NotFoundException);
    });

    it('should reduce the users array length after deletion', () => {
      const initialLength = service.findAll().length;
      service.delete(1);
      expect(service.findAll()).toHaveLength(initialLength - 1);
    });
  });
});
