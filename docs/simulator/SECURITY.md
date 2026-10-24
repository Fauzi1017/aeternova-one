# Security & Trust

## Authentication

Use Supabase Auth.

Recommended:
- Google OAuth
- Email magic link/passwordless

## Guest data

Guest project data remains client-side until the user chooses Save.

Never silently upload guest projects.

## Sharing

Share URLs must use random high-entropy tokens.

Never use:
- sequential IDs
- user IDs
- email addresses

Public shared documents should contain only project data the owner explicitly shared.

## Validation

Run Zod validation:
- on load
- before simulation
- before cloud save
- before share creation

## Rate limits

Apply rate limiting to:
- auth callback
- share creation
- public project fetch
- report generation

## Disclaimer

The UI must make clear that this is an estimation/planning tool and not certified electrical engineering software.
