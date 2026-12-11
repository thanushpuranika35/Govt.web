# CivicPulse Karnataka

CivicPulse Karnataka (HST-23) is a responsive civic-grievance portal for
citizens, department officers, and administrators. It supports English,
Kannada, and Hindi, AI-assisted complaint verification, formal letters, photo
evidence, same-area grouping, SLA tracking, and public analytics.

## Run locally

```powershell
npm install
npm run dev
```

Create a `.env` file from `.env.example` only when connecting optional Gemini or
Supabase services. Without those credentials, the app uses offline AI guidance
and local browser storage with sample grievances.

## Main views

- `/` — Public home and live snapshot
- `/about` — Project overview and workflow
- `/register` — Citizen complaint submission, AI verification, and letter
- `/track` — Ticket ID or phone-number tracking
- `/assistant` — Civic guidance chat
- `/officer` — Officer complaint workspace
- `/admin` — District-wide supervisory dashboard
- `/analytics` — Complaint metrics and CSV summary report
- `/contact` — Support form and public helplines
- `/auth` — Role selection and evaluator demo logins

The role selector is a local demonstration switch, not production
authentication. Configure an identity provider before deploying protected
views to production.

## Validation

```powershell
npm run lint
npm run build
```
