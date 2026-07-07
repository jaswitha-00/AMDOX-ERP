# Core Domain Models & Database Design

**Document Version:** 1.0  
**Project:** AI-Powered Cloud ERP Suite  
**Organization:** AMDOX Technologies  
**Status:** Approved  
**Last Updated:** June 2026

---

## 1. Overview

The database layer provides centralized storage for all ERP modules including User Management, HR, Payroll, Inventory, Finance, and AI Forecasting.

The database is designed using PostgreSQL with Prisma ORM.

---

## 2. Core Domain Entities

### User

| Field | Type |
|---------|---------|
| id | Integer |
| name | String |
| email | String |
| password_hash | String |
| role_id | Integer |
| created_at | Timestamp |
| updated_at | Timestamp |

---

### Role

| Field | Type |
|---------|---------|
| id | Integer |
| role_name | String |

---

### Employee

| Field | Type |
|---------|---------|
| id | Integer |
| employee_code | String |
| user_id | Integer |
| department_id | Integer |
| joining_date | Date |
| status | String |
| created_at | Timestamp |
| updated_at | Timestamp |

---

### Attendance

| Field | Type |
|---------|---------|
| id | Integer |
| employee_id | Integer |
| date | Date |
| check_in | Time |
| check_out | Time |
| status | String |

---

### Payroll

| Field | Type |
|---------|---------|
| id | Integer |
| employee_id | Integer |
| salary | Decimal |
| bonus | Decimal |
| deductions | Decimal |
| net_salary | Decimal |
| pay_period_start | Date |
| pay_period_end | Date |

---

### Product

| Field | Type |
|---------|---------|
| id | Integer |
| product_name | String |
| supplier_id | Integer |
| category | String |
| price | Decimal |

---

### Inventory

| Field | Type |
|---------|---------|
| id | Integer |
| product_id | Integer |
| stock_quantity | Integer |
| warehouse_location | String |
| low_stock_threshold | Integer |

---

### Supplier

| Field | Type |
|---------|---------|
| id | Integer |
| name | String |
| email | String |
| phone | String |

---

### Order

| Field | Type |
|---------|---------|
| id | Integer |
| employee_id | Integer |
| product_id | Integer |
| quantity | Integer |
| total_amount | Decimal |
| status | String |

---

### Transaction

| Field | Type |
|---------|---------|
| id | Integer |
| employee_id | Integer |
| order_id | Integer |
| amount | Decimal |
| transaction_type | String |
| transaction_date | Timestamp |

---

### Forecast

| Field | Type |
|---------|---------|
| id | Integer |
| product_id | Integer |
| predicted_demand | Integer |
| confidence_score | Decimal |
| model_used | String |

---

## 3. Database Standards

All major tables include:

- created_at
- updated_at
- soft_delete flag
- indexed primary key

Benefits:

- Auditability
- Data recovery
- Improved performance

---

## 4. Row-Level Security Strategy

### Tenant Isolation

Each record contains:

```text
tenant_id
```

Example:

```text
User A → Tenant 1
User B → Tenant 2
```

Users can only access records belonging to their tenant.

### Query Filtering

Example:

```sql
SELECT *
FROM employees
WHERE tenant_id = currentTenant;
```

This filter is automatically applied at the application layer.

---

## 5. Database Migration Strategy

Prisma Migrations will be used for schema changes.

Migration Workflow:

```text
Update Schema
      ↓
Generate Migration
      ↓
Review SQL
      ↓
Apply Migration
      ↓
Deploy
```

Benefits:

- Version control
- Rollback support
- Consistent deployments

---

## 6. Seeder Strategy

Seed data will be used for development and testing.

Initial Seed Data:

- Roles
- Departments
- Admin User
- Sample Employees
- Sample Products
- Sample Suppliers

---

## 7. Prisma Studio

Prisma Studio will be used for:

- Viewing database records
- Editing records
- Testing relationships
- Development inspection

Benefits:

- No SQL required
- Faster debugging
- Easy data validation

---

## 8. Conclusion

The database architecture provides a scalable foundation for ERP operations while supporting multi-tenancy, security, auditing, and future expansion.