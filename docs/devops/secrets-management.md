# Secret Management Strategy

Development:
- Store secrets in .env files
- Do not commit secrets to Git

Production:
- AWS Secrets Manager
- HashiCorp Vault

Examples:
- Database passwords
- API keys
- JWT secrets
- Cloud credentials