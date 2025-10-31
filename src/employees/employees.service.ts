import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

@Injectable()
export class EmployeesService {
  private employees = [
    {
      id: 1,
      name: 'John Smith',
      email: 'john.smith@company.com',
      role: 'ENGINEER',
    },
    {
      id: 2,
      name: 'Sarah Johnson',
      email: 'sarah.j@company.com',
      role: 'ADMIN',
    },
    {
      id: 3,
      name: 'Michael Brown',
      email: 'mbrown@company.com',
      role: 'INTERN',
    },
    {
      id: 4,
      name: 'Emily Davis',
      email: 'emily.davis@company.com',
      role: 'ENGINEER',
    },
    {
      id: 5,
      name: 'David Wilson',
      email: 'dwilson@company.com',
      role: 'INTERN',
    },
  ];

  findAll(role?: 'INTERN' | 'ENGINEER' | 'ADMIN') {
    if (role) {
      const rolesArray = this.employees.filter(
        (employee) => employee.role === role,
      );
      if (rolesArray.length === 0)
        throw new NotFoundException('Employee Role Not Found');
      return rolesArray;
    }
    return this.employees;
  }

  findOne(id: number) {
    const employee = this.employees.find((employee) => employee.id === id);

    if (!employee) throw new NotFoundException('Employee Not Found');

    return employee;
  }

  create(createEmployeeDto: CreateEmployeeDto) {
    const employeesByHighestId = [...this.employees].sort(
      (a, b) => b.id - a.id,
    );
    const newEmployee = {
      id: employeesByHighestId[0].id + 1,
      ...createEmployeeDto,
    };
    this.employees.push(newEmployee);
    return newEmployee;
  }

  update(id: number, updateEmployeeDto: UpdateEmployeeDto) {
    this.employees = this.employees.map((employee) => {
      if (employee.id === id) {
        return { ...employee, ...updateEmployeeDto };
      }
      return employee;
    });

    return this.findOne(id);
  }

  remove(id: number) {
    const removedEmployee = this.findOne(id);

    this.employees = this.employees.filter((employee) => employee.id !== id);

    return removedEmployee;
  }
}
