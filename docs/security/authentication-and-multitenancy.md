# Authentication & Multi-Tenancy

**Document Version:** 1.0  
**Project:** AI-Powered Cloud ERP Suite  
**Organization:** AMDOX Technologies  
**Status:** Approved  
**Last Updated:** June 2026

---

## 1. Overview

The AMDOX ERP platform uses role-based authentication and multi-tenant architecture to ensure secure access and data isolation between organizations.

---

## 2. Authentication Architecture

### 2.1 Authentication Provider

**Keycloak**

#### Purpose

- User Authentication
- Single Sign-On (SSO)
- Role Management
- Identity Federation

#### Supported Protocols

- OpenID Connect (OIDC)
- SAML 2.0

---

### 2.2 Authentication Flow

```text
User
  ↓
Frontend (Next.js)
  ↓
Keycloak Login
  ↓
JWT Access Token
  ↓
Backend API (NestJS)
  ↓
Authorization Validation
```

---

## 3. User Roles

| Role | Permissions |
|------|-------------|
| SuperAdmin | Full system access |
| TenantAdmin | Manage tenant users and settings |
| Manager | Manage department operations |
| Viewer | Read-only access |

---

## 4. Multi-Tenant Strategy

### 4.1 Tenant Isolation

Each organization is treated as a separate tenant.

#### Example

```text
Tenant A
 ├── Users
 ├── Employees
 ├── Payroll
 └── Inventory

Tenant B
 ├── Users
 ├── Employees
 ├── Payroll
 └── Inventory
```

Users can access only data belonging to their tenant.

---

## 5. Database Design

### 5.1 Users Table

| Field | Type |
|--------|--------|
| id | Integer |
| name | Varchar |
| email | Varchar |
| role_id | Integer |

### 5.2 TenantUser Table

| Field | Type |
|--------|--------|
| id | Integer |
| tenant_id | Integer |
| user_id | Integer |
| role_id | Integer |

#### Purpose

- Associate users with tenants
- Support multiple organizations

---

## 6. Authorization Strategy

### 6.1 Role-Based Access Control (RBAC)

Implemented using NestJS Guards.

#### Example

```text
SuperAdmin
 ├── Create Users
 ├── Manage Tenants
 └── View Reports

Manager
 ├── Manage Employees
 └── View Department Reports

Viewer
 └── Read Only
```

---

## 7. Token Management

### 7.1 JWT Access Token

#### Purpose

- Authenticate API requests
- Secure communication between frontend and backend

### 7.2 Refresh Token

#### Purpose

- Generate new access tokens when they expire

#### Benefits

- Improved security
- Reduced login frequency
- Better user experience

---

## 8. Token Blacklist

### Technology

Redis

### Purpose

- Store invalidated refresh tokens
- Prevent reuse after logout
- Improve session security

---

## 9. Security Features

- Role-Based Access Control (RBAC)
- JWT Authentication
- Refresh Token Rotation
- Multi-Tenant Data Isolation
- Secure API Access
- Session Management using Redis

---

## 10. Conclusion

The authentication and multi-tenancy architecture ensures secure user access, role-based authorization, tenant data isolation, and scalable identity management for the AMDOX AI-Powered Cloud ERP Suite. This design provides a secure foundation for future ERP modules and enterprise-scale deployments.