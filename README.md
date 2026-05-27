# Course Enrollment System

An online course enrollment system built as a single Next.js project: public
applicant pages, an admin portal, and the API all live in the same repo.

Applicants fill in an enrollment form, upload a profile photo, payment slip and
student ID, set a password, and receive a **reference code**. They log in with
the reference code + password to view and edit their enrollment. Admins log in
with credentials from `.env`, browse and filter enrollments, review documents,
approve/reject, and download a confirmation PDF that includes the profile photo.

## Stack

- **Next.js (App Router)** + **TypeScript** — pages, admin, and API in one app
- **Tailwind CSS** for styling
- **Prisma ORM 7** (driver adapter `@prisma/adapter-pg`) on **Supabase PostgreSQL**
- **Supabase Storage** (private bucket + signed URLs) for uploads
- **jose** for httpOnly session JWTs, **bcryptjs** for password hashing
- **pdfkit** for the confirmation PDF
- **Vitest** for tests
- **pnpm**, deployable to **Vercel**

## Features

### Applicant

- Submit an enrollment form: full name, email, phone, course, education level
- Upload profile photo, payment slip and student ID
- Preview the profile photo before submitting
- Set a password at enrollment time
- Receive a reference code (`CE-XXXXXXXX`)
- Log in with reference code + password to view the enrollment
- View the submitted profile photo and uploaded documents
- Edit personal data and replace the photo / documents

### Admin

- Log in with username/password from `.env`
- See all enrollments; filter by course and status
- View enrollment detail including the applicant's profile photo
- View or download uploaded documents (short-lived signed URLs)
- Approve or reject an enrollment (with an optional note shown on rejection)
- Download an enrollment confirmation PDF that embeds the profile photo

## Data model

The base flow is kept generic via two models so it can be re-themed easily:

- `Submission` — one enrollment. Real columns are only the fields that are
  listed / filtered / sorted in the admin view (`fullName`, `email`, `course`,
  `status`, `createdAt`). Topic-specific fields that are only shown on detail
  pages (`phone`, `educationLevel`, admin review notes) live in the
  `metadata` JSON column.
- `SubmissionDocument` — one row per uploaded file, discriminated by `type`
  (`PROFILE_PHOTO`, `PAYMENT_SLIP`, `STUDENT_ID`). One file per `(submission,
  type)`; replacing overwrites the row and deletes the old object.

## Environment variables

Set these in `.env` (already scaffolded for this project):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Supabase connection (runtime, PgBouncer `:6543`) |
| `DIRECT_URL` | Direct Supabase connection (migrations / `db push`, `:5432`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for Storage uploads / signed URLs |
| `SUPABASE_STORAGE_BUCKET` | Private bucket name (auto-created on first upload) |
| `NEXT_PUBLIC_APP_NAME` | App name shown in the UI |
| `AUTH_SECRET` | Secret used to sign session JWTs (`openssl rand -base64 32`) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Admin portal credentials |

## Getting started

```bash
pnpm install            # also runs `prisma generate` (postinstall)
pnpm prisma db push     # create tables in Supabase (uses DIRECT_URL)
pnpm dev                # http://localhost:3000
```

The private Storage bucket named by `SUPABASE_STORAGE_BUCKET` is created
automatically the first time a file is uploaded.

## Testing & build

```bash
pnpm test     # vitest: validation, reference codes, JWT, uploads, metadata, PDF
pnpm build    # production build + type check
pnpm lint     # eslint
```

## Deploying to Vercel

1. Import the repo into Vercel.
2. Add all environment variables above to the project.
3. Deploy. `prisma generate` runs on install (postinstall); run
   `pnpm prisma db push` once against your Supabase database.

## Project layout

```
app/
  page.tsx                       landing page
  enroll/                        enrollment form (+ photo preview)
  login/                         applicant login
  enrollment/                    view enrollment, edit
  admin/                         admin login, list (filters), detail
  api/                           route handlers (enroll, auth, admin, pdf)
  generated/prisma/              generated Prisma client (gitignored)
components/                      shared UI
lib/                             config, auth/jwt, validation, prisma,
                                 supabase storage, pdf, helpers
prisma/schema.prisma             Submission + SubmissionDocument
tests/                           vitest suites
```
