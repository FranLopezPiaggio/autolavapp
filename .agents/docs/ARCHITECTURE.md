# Project Architecture

## Directory Structure

```txt

src/
├── actions/             # Server Actions for mutations (grouped by domain)
│   ├── clients.ts
│   └── appointments.ts
├── app/                 # Next.js App Router (Pages, Layouts, API Routes)
│   ├── (auth)/          # Authentication routes
│   └── (dashboard)/     # Main app layout and views
├── components/          # React components
│   ├── ui/              # Primitive UI components (Shadcn)
│   └── modules/         # Feature-specific UI components
├── db/                  # Database configuration & schemas
│   ├── schema/          # Drizzle schema definitions
│   └── index.ts         # Database client connection
└── lib/                 # Shared utilities and validations
├── validations/     # Zod schemas
└── utils.ts         # Utility functions

```

## Data Flow Guidelines

- **Reads**: Perform database queries inside React Server Components using Drizzle.
- **Writes**: Use Server Actions validated with Zod schemas.
- **Client Components**: Mark with `'use client'` only when state, event handlers, or browser APIs are required.
