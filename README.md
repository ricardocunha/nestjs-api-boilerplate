# NestJS Boilerplate

A production-ready NestJS starter template featuring in-memory data storage, rate limiting, custom logging, and comprehensive testing.

## Features

- **TypeScript** - Full type safety with strict configurations
- **In-Memory Storage** - Quick prototyping with sample data
- **Rate Limiting** - Request throttling with configurable limits
- **Custom Logger** - File-based logging with timestamp support
- **Global Exception Filter** - Centralized error handling
- **Validation** - Request validation using class-validator
- **CORS** - Cross-Origin Resource Sharing enabled
- **Comprehensive Tests** - Unit and E2E tests with high coverage

## Architecture

The project follows a modular architecture with feature-based organization:

```
src/
├── employees/         # Employee management (in-memory)
├── users/            # User management (in-memory)
├── my-logger/        # Custom logging service
├── all-exceptions.filter.ts  # Global exception handler
├── app.module.ts     # Root application module
└── main.ts           # Application entry point
```

## Request Flow Diagrams

### Successful Request Flow

This diagram shows the complete lifecycle of a successful API request through the application:

```mermaid
sequenceDiagram
    participant Client
    participant CORS
    participant ThrottlerGuard
    participant Controller
    participant ValidationPipe
    participant Service
    participant Logger

    Client->>CORS: HTTP Request (POST /api/users)
    CORS->>ThrottlerGuard: Check Origin & Forward

    ThrottlerGuard->>ThrottlerGuard: Check Rate Limits
    alt Rate Limit Exceeded
        ThrottlerGuard-->>Client: 429 Too Many Requests
    else Within Limits
        ThrottlerGuard->>Controller: Forward Request
    end

    Controller->>ValidationPipe: Validate DTO
    alt Validation Failed
        ValidationPipe-->>Client: 400 Bad Request
    else Validation Passed
        ValidationPipe->>Controller: Valid Data
    end

    Controller->>Service: Call Business Logic
    Service->>Service: Process Data (in-memory)
    Service->>Logger: Log Operation
    Logger->>Logger: Write to File
    Service-->>Controller: Return Result
    Controller-->>Client: 201 Created (JSON Response)
```

### Error Handling Flow

This diagram illustrates how exceptions are caught and processed by the global exception filter:

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Service
    participant ExceptionFilter
    participant Logger

    Client->>Controller: HTTP Request (GET /api/users/999)
    Controller->>Service: findOne(999)
    Service->>Service: Search in-memory array

    alt Resource Not Found
        Service->>Service: throw NotFoundException
        Service-->>ExceptionFilter: NotFoundException
        ExceptionFilter->>Logger: Log Error
        Logger->>Logger: Write to File
        ExceptionFilter->>ExceptionFilter: Format Error Response
        ExceptionFilter-->>Client: 404 Not Found (JSON)
    else Resource Found
        Service-->>Controller: Return Data
        Controller-->>Client: 200 OK (JSON)
    end
```

### Rate Limiting Flow

This diagram demonstrates the two-tier rate limiting system:

```mermaid
sequenceDiagram
    participant Client
    participant ThrottlerGuard
    participant Controller

    Note over ThrottlerGuard: Global Limits:<br/>Short: 3 req/sec<br/>Long: 100 req/min

    Client->>ThrottlerGuard: Request 1
    ThrottlerGuard->>ThrottlerGuard: Check Counters
    ThrottlerGuard->>Controller: ✓ Pass (1/3 short, 1/100 long)
    Controller-->>Client: 200 OK

    Client->>ThrottlerGuard: Request 2
    ThrottlerGuard->>ThrottlerGuard: Check Counters
    ThrottlerGuard->>Controller: ✓ Pass (2/3 short, 2/100 long)
    Controller-->>Client: 200 OK

    Client->>ThrottlerGuard: Request 3
    ThrottlerGuard->>ThrottlerGuard: Check Counters
    ThrottlerGuard->>Controller: ✓ Pass (3/3 short, 3/100 long)
    Controller-->>Client: 200 OK

    Client->>ThrottlerGuard: Request 4 (within 1 sec)
    ThrottlerGuard->>ThrottlerGuard: Check Counters
    ThrottlerGuard-->>Client: ✗ 429 Too Many Requests

    Note over Client,ThrottlerGuard: Wait 1 second...

    Client->>ThrottlerGuard: Request 5 (after 1 sec)
    ThrottlerGuard->>ThrottlerGuard: Reset Short Counter
    ThrottlerGuard->>Controller: ✓ Pass (1/3 short, 5/100 long)
    Controller-->>Client: 200 OK
```

### Custom Throttling (Employees Endpoint)

The employees module has custom throttling rules for specific endpoints:

```mermaid
sequenceDiagram
    participant Client
    participant ThrottlerGuard
    participant EmployeesController
    participant Logger
    participant Service

    Note over EmployeesController: @SkipThrottle() on class<br/>@SkipThrottle({ default: false }) on findAll()<br/>@Throttle({ short: { limit: 1 } }) on findOne()

    Client->>ThrottlerGuard: GET /api/employees
    ThrottlerGuard->>ThrottlerGuard: Apply Global Limits
    ThrottlerGuard->>EmployeesController: Forward Request
    EmployeesController->>Logger: Log Request + IP
    Logger->>Logger: Write to logs/myLogFile.log
    EmployeesController->>Service: findAll()
    Service-->>Client: 200 OK (Employee List)

    Client->>ThrottlerGuard: GET /api/employees/1
    ThrottlerGuard->>ThrottlerGuard: Apply Custom Limit (1/sec)
    ThrottlerGuard->>EmployeesController: Forward Request
    EmployeesController->>Service: findOne(1)
    Service-->>Client: 200 OK (Employee Data)

    Client->>ThrottlerGuard: GET /api/employees/2 (within 1 sec)
    ThrottlerGuard->>ThrottlerGuard: Check Custom Limit
    ThrottlerGuard-->>Client: ✗ 429 Too Many Requests
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nestjs-boilerplate
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development mode
```bash
npm run start:dev
```

### Production mode
```bash
npm run build
npm run start:prod
```

### Debug mode
```bash
npm run start:debug
```

The API will be available at `http://localhost:3000/api`

## API Endpoints

### Root Endpoint
- `GET /api` - Returns "Hello World!"

### Users Endpoints
- `GET /api/users` - Get all users (optional `?role=INTERN|ENGINEER|ADMIN`)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Employees Endpoints
- `GET /api/employees` - Get all employees (optional `?role=INTERN|ENGINEER|ADMIN`)
- `GET /api/employees/:id` - Get employee by ID
- `POST /api/employees` - Create new employee
- `PATCH /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

## Testing

### Run unit tests
```bash
npm test
```

### Run tests with coverage
```bash
npm run test:cov
```

### Run E2E tests
```bash
npm run test:e2e
```

### Watch mode
```bash
npm run test:watch
```

## Rate Limiting

The application includes two-tier rate limiting:
- **Short-term**: 3 requests per second
- **Long-term**: 100 requests per minute

The employees endpoints have custom throttling:
- List all employees: Standard rate limits apply
- Get single employee: Limited to 1 request per second

## Logging

The custom logger service provides:
- Console logging for development
- File-based logging to `logs/myLogFile.log`
- Timestamp formatting (US format, Chicago timezone)
- Automatic log directory creation
- Error and info level logging

## Code Quality

### Linting
```bash
npm run lint
```

### Formatting
```bash
npm run format
```

## Data Models

Both Users and Employees share the same structure:

```typescript
interface User | Employee {
  id: number;
  name: string;
  email: string;
  role: 'INTERN' | 'ENGINEER' | 'ADMIN';
}
```

Each module comes pre-populated with sample data for quick prototyping and testing.

## Project Structure

- **Controllers** - Handle HTTP requests and responses
- **Services** - Contain business logic
- **Modules** - Organize related features
- **DTOs** - Data Transfer Objects for validation
- **Filters** - Exception handling middleware
- **Guards** - Rate limiting protection

## Technologies Used

- **Framework**: NestJS v11
- **Language**: TypeScript v5
- **Validation**: class-validator, class-transformer
- **Testing**: Jest v30, Supertest v7
- **Linting**: ESLint v9, Prettier v3
- **Rate Limiting**: @nestjs/throttler v6

## Extending This Boilerplate

This starter template uses in-memory storage for quick prototyping. To add a real database:

1. **Add your preferred ORM** (Prisma, TypeORM, MikroORM)
2. **Update the services** to use database repositories instead of in-memory arrays
3. **Add database configuration** to your environment variables
4. **Update tests** to use database mocking or test databases

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the UNLICENSED license.

## Support

For issues and questions, please open an issue on the repository.
