import type { ComplaintTitle } from "../types/grievance";

export const ADMIN_AUTH_KEY = "anushpath_admin_session";
export const ADMIN_AUTH_EVENT = "anushpath-admin-auth-change";

export type AllowedDepartment = "ALL" | ComplaintTitle;

export interface AdminSession {
  email: string;
  role: string;
  allowedDepartment: AllowedDepartment;
  loggedIn: boolean;
  loggedInAt: string;
}

export const DEFAULT_ADMIN_PASSWORD = "admin123";

const EXACT_DEPARTMENT_MAP: Record<string, ComplaintTitle> = {
  "road@anushpath.gov.in": "Road",
  "transport@anushpath.gov.in": "Transport",
  "garbage@anushpath.gov.in": "Garbage",
  "electricity@anushpath.gov.in": "Electricity",
  "drainage@anushpath.gov.in": "Drainage",
  "water@anushpath.gov.in": "Water",
};

export function resolveAllowedDepartmentForEmail(
  normalizedEmail: string,
): ComplaintTitle | null {
  return EXACT_DEPARTMENT_MAP[normalizedEmail] ?? null;
}

export function validateAdminCredentials(
  email: string,
  password: string,
): {
  valid: boolean;
  normalizedEmail: string;
  allowedDepartment: ComplaintTitle | null;
} {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedPassword = password.trim();

  if (!normalizedEmail || trimmedPassword !== DEFAULT_ADMIN_PASSWORD) {
    return { valid: false, normalizedEmail, allowedDepartment: null };
  }

  const matchedDept = resolveAllowedDepartmentForEmail(normalizedEmail);
  if (!matchedDept) {
    return { valid: false, normalizedEmail, allowedDepartment: null };
  }

  return {
    valid: true,
    normalizedEmail,
    allowedDepartment: matchedDept,
  };
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSession>;
    if (
      !parsed ||
      parsed.loggedIn === false ||
      typeof parsed.email !== "string" ||
      !parsed.email.trim()
    ) {
      return null;
    }

    const normalizedEmail = parsed.email.trim().toLowerCase();
    const matchedDept = resolveAllowedDepartmentForEmail(normalizedEmail);
    if (!matchedDept) {
      return null;
    }

    return {
      email: normalizedEmail,
      role: `${matchedDept} Department`,
      allowedDepartment: matchedDept,
      loggedIn: true,
      loggedInAt: parsed.loggedInAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
  } catch {
    // Keep React in-memory session active even if localStorage is blocked
  }
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ADMIN_AUTH_KEY);
    window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
  } catch {
    // Ignore storage clear errors
  }
}
