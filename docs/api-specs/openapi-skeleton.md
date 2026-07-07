# AMDOX ERP API Contract (OpenAPI Skeleton)

## Authentication
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout

## Employees
GET /api/employees
GET /api/employees/{id}
POST /api/employees
PUT /api/employees/{id}
DELETE /api/employees/{id}

## Attendance
GET /api/attendance
POST /api/attendance/checkin
POST /api/attendance/checkout

## Payroll
GET /api/payroll
POST /api/payroll/generate

## Products
GET /api/products
POST /api/products

## Orders
GET /api/orders
POST /api/orders

## Forecasts
GET /api/forecasts
POST /api/forecasts/generate