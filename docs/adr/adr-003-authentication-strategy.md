# ADR-003: Authentication Strategy

## Status

Accepted

## Context

The ERP platform requires secure authentication and authorization for multiple organizations.

## Decision

Use Keycloak with JWT authentication and Role-Based Access Control (RBAC).

## Consequences

Benefits:

- Centralized authentication
- Multi-tenant support
- Role management
- Enterprise security features