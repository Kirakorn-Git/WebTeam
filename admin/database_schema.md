# Database Schema — Supabase Project

> Stack: **Supabase** (PostgreSQL + Auth + Storage + RLS)

---

## Tables Overview

| Table | Description |
|-------|-------------|
| `profiles` | User profile, linked to `auth.users` |
| `applications` | Program applications submitted by users |
| `tracks` | Learning tracks (AI, Data, Design, Dev) |
| `tasks` | Kanban board tasks per user |
| `channels` | Community chat channels |
| `messages` | Messages inside channels |
| `services` | Freelance/mentor services offered by users |

---

## Table Definitions

### `profiles`
Linked 1-to-1 with `auth.users`. Auto-created on signup via trigger.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK, FK → `auth.users` |
| `full_name` | `text` | |
| `avatar_url` | `text` | |
| `role` | `text` | `'student' \| 'mentor' \| 'admin' \| 'sme'` |
| `updated_at` | `timestamptz` | |

---

### `applications`
Submitted program applications.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK |
| `user_id` | `uuid` | FK → `auth.users` |
| `photo_url` | `text` | |
| `full_name` | `text` | required |
| `email` | `text` | required |
| `phone` | `text` | |
| `track` | `text` | required |
| `track_label` | `text` | |
| `summary` | `text` | |
| `educations` | `jsonb` | default `[]` |
| `experiences` | `jsonb` | default `[]` |
| `skills` | `text` | |
| `links` | `jsonb` | default `{}` |
| `status` | `text` | `'pending' \| 'approved' \| 'rejected'` |
| `score` | `int` | default `0` |
| `quiz_score` | `int` | default `0` |
| `created_at` | `timestamptz` | |

---

### `tracks`
Learning tracks available in the program.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK |
| `name` | `text` | |
| `description` | `text` | |
| `icon` | `text` | Lucide icon name e.g. `'Brain'`, `'Code2'` |
| `created_at` | `timestamptz` | |

**Seed data:**
- `AI Engineering` — Brain
- `Data Analytics` — BarChart3
- `Product Design` — Palette
- `Full-stack Dev` — Code2

---

### `tasks`
Kanban board tasks, scoped per user.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK |
| `title` | `text` | required |
| `tag` | `text` | |
| `priority` | `text` | `'low' \| 'med' \| 'high'` |
| `due_date` | `date` | |
| `comments_count` | `int` | default `0` |
| `files_count` | `int` | default `0` |
| `column_name` | `text` | `'Todo' \| 'Doing' \| 'Review' \| 'Done'` |
| `user_id` | `uuid` | FK → `auth.users` |
| `created_at` | `timestamptz` | |

---

### `channels`
Community chat channels.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK |
| `name` | `text` | unique |
| `description` | `text` | |
| `is_active` | `boolean` | default `true` |
| `created_at` | `timestamptz` | |

**Seed data:** `general`, `ai-ml`, `data-analytics`, `design`

---

### `messages`
Messages inside channels.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK |
| `channel_id` | `uuid` | FK → `channels` |
| `user_id` | `uuid` | FK → `auth.users` |
| `text` | `text` | required |
| `created_at` | `timestamptz` | |

---

### `services`
Services listed by mentors/SMEs.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK |
| `user_id` | `uuid` | FK → `profiles(id)` (not auth.users) |
| `title` | `text` | required |
| `description` | `text` | required |
| `starting_price` | `numeric` | required |
| `category` | `text` | |
| `cover_image` | `text` | |
| `gallery_images` | `jsonb` | default `[]` |
| `created_at` | `timestamptz` | |

> ⚠️ FK points to `profiles(id)`, not `auth.users(id)`

---

## Row Level Security (RLS) Policies

All tables have RLS enabled.

| Table | Operation | Rule |
|-------|-----------|------|
| `profiles` | SELECT | Public (everyone) |
| `profiles` | UPDATE | Own row only (`auth.uid() = id`) |
| `applications` | SELECT | Own row or admin role |
| `applications` | INSERT | Own row only |
| `applications` | UPDATE | Own row only |
| `channels` | SELECT | Public |
| `messages` | SELECT | Public |
| `messages` | INSERT | Authenticated users only |
| `services` | SELECT | Public |
| `services` | INSERT/UPDATE/DELETE | Own row only |

---

## Storage

**Bucket:** `service-images`

| Policy | Rule |
|--------|------|
| Upload | Authenticated users only |
| View | Public |

---

## Functions & Triggers

### `handle_new_user()`
Auto-creates a `profiles` row when a new user signs up.

```sql
-- Trigger: on_auth_user_created
-- Fires: AFTER INSERT on auth.users
-- Inserts into profiles using raw_user_meta_data (full_name, avatar_url)
```

---

## Key Relationships

```
auth.users
  ├── profiles (1:1, auto via trigger)
  ├── applications (1:N)
  ├── tasks (1:N)
  └── messages (1:N)

profiles
  └── services (1:N) ← FK is on profiles, not auth.users

channels
  └── messages (1:N)
```

---

## Notes for Development

- `role` values in `profiles`: `student | mentor | admin | sme`
- `status` values in `applications`: `pending | approved | rejected`
- `column_name` values in `tasks`: `Todo | Doing | Review | Done`
- `priority` values in `tasks`: `low | med | high`
- `educations`, `experiences` in `applications` are stored as **JSONB arrays**
- `links` in `applications` is stored as a **JSONB object**
- `gallery_images` in `services` is stored as a **JSONB array**
