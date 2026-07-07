# Architecture Design

**Document Version:** 1.0  
**Project:** AI-Powered Cloud ERP Suite  
**Organization:** AMDOX Technologies  
**Status:** Approved  
**Last Updated:** June 2026

---

## Overview

The architecture design phase defines the system structure, component interactions, database design, API contract foundation, and project repository organization for the AMDOX AI-Powered Cloud ERP Suite.

---

## C4 Architecture Diagrams

### System Context Diagram

Purpose:

The System Context Diagram provides a high-level view of the ERP platform and its users.

Actors:

- Finance Team
- HR Team
- Inventory Team
- Employees

System:

- AMDOX ERP System

Description:

All stakeholders interact with a centralized ERP platform to perform business operations such as employee management, payroll processing, inventory tracking, and forecasting.

**Diagram:** `context-diagram.png`

---

### Container Diagram

Purpose:

The Container Diagram shows the major technical building blocks of the ERP platform.

Containers:

#### Frontend

Technology:
- Next.js

Responsibilities:
- Dashboard UI
- User interaction
- Reporting views

#### Backend API

Technology:
- NestJS

Responsibilities:
- Business logic
- Authentication
- Data processing
- API endpoints

#### PostgreSQL Database

Technology:
- PostgreSQL

Responsibilities:
- Data persistence
- Transaction storage
- Employee records
- Inventory records

#### AI Forecast Service

Technology:
- Python

Responsibilities:
- Demand forecasting
- Inventory prediction
- Analytics processing

**Diagram:** `container-diagram.png`

---

### Component Diagram

Purpose:

The Component Diagram breaks the Backend API into functional modules.

Components:

- Authentication Module
- User Management Module
- Employee Management Module
- Attendance Module
- Payroll Module
- Inventory Module
- Supplier Module
- Orders Module
- Transactions Module
- Forecast Module
- Reporting Module

**Diagram:** `component-diagram.png`

---

## Database Architecture

### Entity Relationship Diagram (ERD)

The ERP database follows a relational architecture implemented using PostgreSQL.

Core Entities:

- Users
- Roles
- Employees
- Departments
- Department Managers
- Employee Salary
- Attendance
- Payroll
- Suppliers
- Products
- Inventory
- Inventory Transactions
- Orders
- Transactions
- Forecasts

Key Relationships:

- One Role can have many Users.
- One User can be linked to one Employee.
- One Employee belongs to one Department.
- One Product belongs to one Supplier.
- One Product has one Inventory record.
- One Employee can create multiple Orders.
- One Order can generate multiple Transactions.

**Diagram:** `erd.png`

---

## API Contract Design

### OpenAPI 3.1 Skeleton

The API contract is defined using the OpenAPI 3.1 specification.

Primary Endpoints:

#### Authentication

- POST /api/auth/login
- POST /api/auth/register

#### Employees

- GET /api/employees
- POST /api/employees
- PUT /api/employees/{id}
- DELETE /api/employees/{id}

#### Attendance

- POST /api/attendance/checkin
- POST /api/attendance/checkout

#### Payroll

- GET /api/payroll
- POST /api/payroll/generate

#### Inventory

- GET /api/inventory
- POST /api/inventory

#### Forecasting

- GET /api/forecast

---

## Monorepo Structure

The project follows a Turborepo-based monorepo architecture.

```text
amdx-erp/
│
├── apps/
│   ├── web/
│   ├── api/
│   └── ml-service/
│
├── packages/
│   ├── ui/
│   └── db/
│
├── docs/
│
├── package.json
└── turbo.json
```

### Benefits

- Shared code reuse
- Simplified dependency management
- Centralized development workflow
- Easier deployment and maintenance

---

## Architecture Decisions

### AD-01

Decision:
Use PostgreSQL as the primary database.

Reason:
Strong relational support and scalability.

### AD-02

Decision:
Use NestJS for backend services.

Reason:
Modular architecture and TypeScript support.

### AD-03

Decision:
Use Next.js for frontend development.

Reason:
Modern React framework with excellent performance.

### AD-04

Decision:
Use Python for AI forecasting services.

Reason:
Extensive machine learning ecosystem.

---

## Conclusion

The architecture design phase established the structural foundation of the AMDOX AI-Powered Cloud ERP Suite by defining system interactions, application containers, backend components, database entities, API contracts, and repository organization. These architectural decisions provide a scalable and maintainable foundation for future development.