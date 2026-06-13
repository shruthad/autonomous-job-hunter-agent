export const applicationStatuses = ["SAVED", "APPLIED", "INTERVIEWING", "OFFER", "REJECTED", "SKIPPED"] as const;

export const activityTypes = [
  "JOB_CREATED",
  "JOB_ANALYZED",
  "RESUME_ANALYZED",
  "APPLICATION_UPDATED",
  "COVER_LETTER_CREATED",
  "INTERVIEW_PREP_CREATED"
] as const;

export const questionCategories = ["TECHNICAL", "BEHAVIORAL", "ML", "NLP", "LLM", "SQL"] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];
export type ActivityType = (typeof activityTypes)[number];
export type QuestionCategory = (typeof questionCategories)[number];
