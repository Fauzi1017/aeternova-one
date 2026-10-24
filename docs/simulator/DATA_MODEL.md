# Data Model

## projects

```sql
id uuid primary key
user_id uuid references auth.users(id)
name text not null
description text
document jsonb not null
is_shared boolean default false
share_token text unique
created_at timestamptz
updated_at timestamptz
```

## project_versions

```sql
id uuid primary key
project_id uuid references projects(id)
document jsonb not null
created_at timestamptz
```

## shared_projects

```sql
id uuid primary key
project_id uuid references projects(id)
token text unique not null
enabled boolean default true
created_at timestamptz
expires_at timestamptz
```

## document shape

```ts
type ProjectDocument = {
  schemaVersion: 1
  metadata: {
    name: string
    currency: "IDR"
    createdAt: string
  }
  settings: {
    timezone: string
    simulationDate: string
    timeStepMinutes: 15
    tariffPerKwh: number
  }
  nodes: Array<{
    id: string
    type: string
    position: { x: number; y: number }
    data: Record<string, unknown>
  }>
  edges: Array<{
    id: string
    source: string
    sourceHandle?: string
    target: string
    targetHandle?: string
  }>
}
```

## RLS

Users may only access rows where:
`projects.user_id = auth.uid()`

Shared access should use a server-validated token flow. Do not expose broad database read policies just to support sharing.
