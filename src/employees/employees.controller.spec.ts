import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';

describe('EmployeesController', () => {
  let controller: EmployeesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeesController],
      providers: [EmployeesService],
    }).compile();

    controller = module.get<EmployeesController>(EmployeesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all employees when no role filter is provided', () => {
      const result = controller.findAll('127.0.0.1');
      expect(result).toHaveLength(5);
    });

    it('should return employees filtered by role', () => {
      const result = controller.findAll('127.0.0.1', 'INTERN');
      expect(result).toHaveLength(2);
      result.forEach((employee) => {
        expect(employee.role).toBe('INTERN');
      });
    });
  });

  describe('findOne', () => {
    it('should return a single employee by id', () => {
      const result = controller.findOne(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });
  });

  describe('create', () => {
    it('should create a new employee', () => {
      const createEmployeeDto = {
        name: 'Test Employee',
        email: 'test@example.com',
        role: 'ENGINEER' as const,
      };
      const result = controller.create(createEmployeeDto);
      expect(result).toBeDefined();
      expect(result.name).toBe('Test Employee');
      expect(result.email).toBe('test@example.com');
    });
  });

  describe('update', () => {
    it('should update an existing employee', () => {
      const updateEmployeeDto = {
        name: 'Updated Name',
      };
      const result = controller.update(1, updateEmployeeDto);
      expect(result.name).toBe('Updated Name');
    });
  });

  describe('remove', () => {
    it('should delete an employee and return it', () => {
      const result = controller.remove(1);
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });
  });
});
