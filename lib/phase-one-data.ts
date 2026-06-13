import {
  BarChart3,
  LayoutDashboard,
  Satellite,
  TableProperties
} from "lucide-react";

export const phaseOneNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, phase: "P2", href: "/" },
  { label: "Job Intelligence", icon: Satellite, phase: "AI", href: "/intelligence" },
  { label: "Application Tracker", icon: TableProperties, phase: "P2", href: "/tracker" },
  { label: "Analytics", icon: BarChart3, phase: "P7", href: "/analytics" }
];

export const phaseOneStats = [
  { label: "Models", value: "8", helper: "Prisma entities" },
  { label: "User profile", value: "1", helper: "Configured account" },
  { label: "AI flows", value: "7", helper: "Mapped for later phases" },
  { label: "Statuses", value: "6", helper: "Tracker lifecycle" },
  { label: "Database", value: "Supabase", helper: "Postgres-ready" },
  { label: "Import", value: "Manual", helper: "No LinkedIn scraping" }
];
