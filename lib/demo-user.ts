export const appUserEmail = process.env.APP_USER_EMAIL || "demo@jobhunter.local";
export const appUserName = process.env.APP_USER_NAME || "Configured User";
export const appUserPassword = process.env.APP_USER_PASSWORD || "change-me";

// Backward-compatible name used by existing modules.
export const demoEmail = appUserEmail;
