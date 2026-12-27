# Database Design

## Domain Model

The business handles two main workflows: **Quick Washing** (high frequency, short time) and **Detailing Treatments** (low frequency, long duration).

### Entities

1. **clients**: Standard customer profile (Name, Phone).
2. **vehicles**: Belongs to a client. Identified uniquely by `plate` (Patente/Dominio).
3. **services**: Catalog of offered services (Name, Estimated Duration in minutes, Base Price).
4. **appointments**: Represents scheduled slots in a work bay.

## Conventions

- Table and column names in Database: `snake_case`
- Exported TypeScript identifiers: `camelCase`
- All tables must include standard `id` (UUID) and `created_at` timestamp.
