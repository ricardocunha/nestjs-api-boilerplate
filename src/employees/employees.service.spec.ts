import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesService } from './employees.service';
import { NotFoundException } from '@nestjs/common';

describe('EmployeesService', () => {
  let service: EmployeesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmployeesService],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all employees when no role filter is provided', () => {
      const employees = service.findAll();
      expect(employees).toHaveLength(5);
      expect(employees[0]).toHaveProperty('id');
      expect(employees[0]).toHaveProperty('name');
      expect(employees[0]).toHaveProperty('email');
      expect(employees[0]).toHaveProperty('role');
    });

    it('should return employees filtered by INTERN role', () => {
      const employees = service.findAll('INTERN');
      expect(employees).toHaveLength(2);
      employees.forEach((employee) => {
        expect(employee.role).toBe('INTERN');
      });
    });

    it('should return employees filtered by ENGINEER role', () => {
      const employees = service.findAll('ENGINEER');
      expect(employees).toHaveLength(2);
      employees.forEach((employee) => {
        expect(employee.role).toBe('ENGINEER');
      });
    });

    it('should return employees filtered by ADMIN role', () => {
      const employees = service.findAll('ADMIN');
      expect(employees).toHaveLength(1);
      expect(employees[0].role).toBe('ADMIN');
    });

    it('should throw NotFoundException when no employees match the role', () => {
      service['employees'] = [];
      expect(() => service.findAll('ADMIN')).toThrow(NotFoundException);
      expect(() => service.findAll('ADMIN')).toThrow('Employee Role Not Found');
    });
  });

  describe('findOne', () => {
    it('should return an employee by id', () => {
      const employee = service.findOne(1);
      expect(employee).toBeDefined();
      expect(employee.id).toBe(1);
      expect(employee.name).toBe('John Smith');
    });

    it('should throw NotFoundException when employee does not exist', () => {
      expect(() => service.findOne(999)).toThrow(NotFoundException);
      expect(() => service.findOne(999)).toThrow('Employee Not Found');
    });
  });

  describe('create', () => {
    it('should create a new employee', () => {
      const createEmployeeDto = {
        name: 'Test Employee',
        email: 'test@example.com',
        role: 'ENGINEER' as const,
      };
      const newEmployee = service.create(createEmployeeDto);
      expect(newEmployee).toBeDefined();
      expect(newEmployee.id).toBe(6);
      expect(newEmployee.name).toBe('Test Employee');
      expect(newEmployee.email).toBe('test@example.com');
      expect(newEmployee.role).toBe('ENGINEER');
    });

    it('should assign an incremented id to new employees', () => {
      const firstEmployee = service.create({
        name: 'Employee 1',
        email: 'emp1@example.com',
        role: 'INTERN',
      });
      const secondEmployee = service.create({
        name: 'Employee 2',
        email: 'emp2@example.com',
        role: 'ADMIN',
      });
      expect(secondEmployee.id).toBe(firstEmployee.id + 1);
    });
  });

  describe('update', () => {
    it('should update an existing employee', () => {
      const updateEmployeeDto = {
        name: 'Updated Name',
        email: 'updated@example.com',
      };
      const updatedEmployee = service.update(1, updateEmployeeDto);
      expect(updatedEmployee.id).toBe(1);
      expect(updatedEmployee.name).toBe('Updated Name');
      expect(updatedEmployee.email).toBe('updated@example.com');
    });

    it('should partially update employee properties', () => {
      const originalEmployee = service.findOne(2);
      const updateEmployeeDto = { name: 'New Name' };
      const updatedEmployee = service.update(2, updateEmployeeDto);
      expect(updatedEmployee.name).toBe('New Name');
      expect(updatedEmployee.email).toBe(originalEmployee.email);
      expect(updatedEmployee.role).toBe(originalEmployee.role);
    });

    it('should throw NotFoundException when updating non-existent employee', () => {
      expect(() => service.update(999, { name: 'Test' })).toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete an employee and return the deleted employee', () => {
      const deletedEmployee = service.remove(1);
      expect(deletedEmployee.id).toBe(1);
      expect(() => service.findOne(1)).toThrow(NotFoundException);
    });

    it('should throw NotFoundException when deleting non-existent employee', () => {
      expect(() => service.remove(999)).toThrow(NotFoundException);
    });

    it('should reduce the employees array length after deletion', () => {
      const initialLength = service.findAll().length;
      service.remove(1);
      expect(service.findAll()).toHaveLength(initialLength - 1);
    });
  });
});
