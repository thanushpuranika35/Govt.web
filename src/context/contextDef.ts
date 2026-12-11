import { createContext, type Dispatch, type SetStateAction } from "react";
import type { Translations } from "../i18n/translations";
import type { Grievance, Language } from "../types/grievance";

export interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  userRole: "Citizen" | "Officer" | "Admin" | null;
  setUserRole: (role: "Citizen" | "Officer" | "Admin" | null) => void;
  userEmail: string | null;
  setUserEmail: (email: string | null) => void;
  t: Translations;
  grievances: Grievance[];
  loadingGrievances: boolean;
  refreshGrievances: () => Promise<void>;
  setGrievances: Dispatch<SetStateAction<Grievance[]>>;
  geminiConfigured: boolean;
  refreshGeminiStatus: () => void;
  nowMs: number;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);
