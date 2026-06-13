# Autonomous Job Hunter Agent Wireframe

## App Shell

- Left navigation on desktop; compact top-first layout on smaller screens.
- Primary workspace uses full-width operational panels, not marketing sections.
- Core workflow order: discover job -> analyze fit -> tailor resume -> generate cover letter -> track application -> prep interview -> review analytics.

## Pages

### Dashboard

- KPI row: total jobs found, applied jobs, shortlisted jobs, interview pipeline, average fit score, upcoming follow-ups.
- Main content: recent applications, high-fit saved jobs, follow-up queue, activity feed.
- Empty state: prompt to paste a JD or import CSV.

### Job Discovery

- Manual JD paste form with title, company, location, link, salary, and skills.
- Manual JD intake for one-off roles, plus configured source ingestion for real job feeds.
- AI output panel: JD summary, extracted skills, fit score, fit explanation, Apply or Skip recommendation.

### Resume Profile

- Resume paste/upload input.
- Job selector.
- Match results: matching skills, missing skills, ATS keywords, suggested tailored bullets.

### Cover Letter Generator

- Job selector and resume selector.
- Generation controls for tone and length.
- Editable cover letter editor with save version action.

### Application Tracker

- Dense table with company, role, status, fit score, applied date, follow-up date, notes, resume version, cover letter version.
- Status values: Saved, Applied, Interviewing, Offer, Rejected, Skipped.
- Empty state for no applications and loading rows for pending fetches.

### Interview Prep

- Question generator by category: technical, behavioral, ML, NLP, LLM, SQL.
- Sample answers and mock interview mode.
- Save generated questions to selected job.

### Analytics

- Applications by status.
- Fit score distribution.
- Top missing skills.
- Jobs by company and location.
- Weekly application activity.

## Data Model Map

- `User`: local MVP account.
- `Resume`: pasted or uploaded resume text.
- `Job`: saved JD, metadata, AI analysis, extracted skills, recommendation.
- `Application`: tracker status and dates.
- `CoverLetter`: generated editable versions.
- `InterviewQuestion`: generated prep content by category.
- `SkillGap`: missing skills and recommendations.
- `ActivityLog`: audit trail for dashboard activity.

Database note: application statuses, activity types, and question categories remain strings in Prisma so the app can evolve statuses without enum migrations.
