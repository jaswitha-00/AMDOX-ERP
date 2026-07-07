# API Gateway & Base Endpoints

**Document Version:** 1.0  
**Project:** AI-Powered Cloud ERP Suite  
**Organization:** AMDOX Technologies  
**Status:** Approved  
**Last Updated:** June 2026

---

## 1. Overview

The API Gateway serves as the central entry point for all client requests. It handles routing, validation, authentication, error handling, and communication between the frontend and backend services.

Technology Stack:

- NestJS
- OpenAPI 3.1
- Swagger UI
- PostgreSQL
- Prisma ORM

---

## 2. NestJS Application Bootstrap

### Global Exception Filters

Purpose:

- Handle application errors consistently
- Return standardized API responses
- Prevent internal error leakage

Example Response:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

---

### Validation Pipe

Technology:

- class-validator

Purpose:

- Validate request payloads
- Prevent invalid data from entering the system

Example:

```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

Validation Rules:

- Name is required
- Email must be valid
- Required fields cannot be empty

---

### Interceptors

Purpose:

- Request logging
- Response transformation
- Performance monitoring

Benefits:

- Centralized request processing
- Better observability

---

## 3. Health Check Endpoints

Health endpoints help monitor application status.

### Live Check

Endpoint:

```http
GET /health/live
```

Purpose:

- Verify that the application is running

Example Response:

```json
{
  "status": "UP"
}
```

---

### Readiness Check

Endpoint:

```http
GET /health/ready
```

Purpose:

- Verify that dependencies are available

Example Response:

```json
{
  "status": "READY"
}
```

---

### Database Check

Endpoint:

```http
GET /health/db
```

Purpose:

- Verify database connectivity

Example Response:

```json
{
  "database": "CONNECTED"
}
```

---

## 4. OpenAPI Documentation

### Swagger UI

Endpoint:

```http
/api-docs
```

Purpose:

- API exploration
- Endpoint documentation
- Request testing

Benefits:

- Developer-friendly documentation
- Faster integration
- Automatic API reference generation

---

## 5. Base API Endpoints

### Authentication

| Method | Endpoint |
|----------|----------|
| POST | /api/auth/login |
| POST | /api/auth/register |
| POST | /api/auth/logout |

---

### Employees

| Method | Endpoint |
|----------|----------|
| GET | /api/employees |
| POST | /api/employees |
| PUT | /api/employees/{id} |
| DELETE | /api/employees/{id} |

---

### Attendance

| Method | Endpoint |
|----------|----------|
| POST | /api/attendance/checkin |
| POST | /api/attendance/checkout |
| GET | /api/attendance |

---

### Payroll

| Method | Endpoint |
|----------|----------|
| GET | /api/payroll |
| POST | /api/payroll/generate |

---

### Inventory

| Method | Endpoint |
|----------|----------|
| GET | /api/inventory |
| POST | /api/inventory |
| PUT | /api/inventory/{id} |

---

### Forecasting

| Method | Endpoint |
|----------|----------|
| GET | /api/forecast |

---

## 6. Postman Collection

Purpose:

- API testing
- Endpoint validation
- Team collaboration

Source:

- Automatically generated from OpenAPI specification

Benefits:

- Consistent API testing
- Reduced manual configuration
- Faster development workflow

---

## 7. API Request Flow

```text
Client
   ↓
API Gateway
   ↓
Validation Pipe
   ↓
Authentication
   ↓
Business Logic
   ↓
Database
   ↓
Response
```

---

## 8. Conclusion

The API Gateway architecture provides a secure, scalable, and maintainable interface for accessing ERP services. Health monitoring, request validation, documentation, and standardized endpoint management establish a strong foundation for future module development.