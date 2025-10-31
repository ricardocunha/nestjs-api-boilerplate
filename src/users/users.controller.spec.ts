import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [UsersService],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all users when no role filter is provided', () => {
      const result = controller.findAll();
      expect(result).toHaveLength(5);
    });

    it('should return users filtered by role', () => {
      const result = controller.findAll('INTERN');
      expect(result).toHaveLength(2);
      result.forEach((user) => {
        expect(user.role).toBe('INTERN');
      });
    });
  });

  describe('findOne', () => {
    it('should return a single user by id', () => {
      const result = controller.findOne(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });
  });

  describe('create', () => {
    it('should create a new user', () => {
      const createUserDto = {
        name: 'Test User',
        email: 'test@example.com',
        role: 'ENGINEER' as const,
      };
      const result = controller.create(createUserDto);
      expect(result).toBeDefined();
      expect(result.name).toBe('Test User');
      expect(result.email).toBe('test@example.com');
    });
  });

  describe('update', () => {
    it('should update an existing user', () => {
      const updateUserDto = {
        name: 'Updated Name',
      };
      const result = controller.update(1, updateUserDto);
      expect(result.name).toBe('Updated Name');
    });
  });

  describe('delete', () => {
    it('should delete a user and return it', () => {
      const result = controller.delete(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });
  });
});
