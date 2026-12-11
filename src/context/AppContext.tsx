import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { TRANSLATIONS } from "../i18n/translations";
import { hasGeminiKey } from "../services/geminiTriage";
import {
  GRIEVANCES_UPDATED_EVENT,
  LOCAL_STORAGE_KEY,
  listGrievances,
} from "../services/grievanceStore";
import type { Grievance, Language } from "../types/grievance";
import { AppContext } from "./contextDef";

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [userRole, setUserRole] = useState<
    "Citizen" | "Officer" | "Admin" | null
  >(() => {
    const role = window.localStorage.getItem("civicpulse_user_role");
    return role === "Citizen" || role === "Officer" || role === "Admin"
      ? role
      : null;
  });
  const [userEmail, setUserEmail] = useState<string | null>(() =>
    window.localStorage.getItem("civicpulse_user_email"),
  );
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [loadingGrievances, setLoadingGrievances] = useState<boolean>(true);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(() =>
    hasGeminiKey(),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const refreshGrievances = useCallback(async () => {
    setLoadingGrievances(true);
    try {
      const items = await listGrievances();
      setGrievances(items);
    } finally {
      setLoadingGrievances(false);
    }
  }, []);

  const refreshGeminiStatus = useCallback(() => {
    setGeminiConfigured(hasGeminiKey());
  }, []);

  useEffect(() => {
    let active = true;
    void listGrievances().then((items) => {
      if (active) {
        setGrievances(items);
        setLoadingGrievances(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === null || event.key === LOCAL_STORAGE_KEY) {
        void refreshGrievances();
      }
    };
    const handleLocalUpdate = () => {
      void refreshGrievances();
    };
    const handleWindowFocus = () => {
      void refreshGrievances();
    };

    window.addEventListener("storage", handleStorageSync);
    window.addEventListener(GRIEVANCES_UPDATED_EVENT, handleLocalUpdate);
    window.addEventListener("focus", handleWindowFocus);
    return () => {
      window.removeEventListener("storage", handleStorageSync);
      window.removeEventListener(GRIEVANCES_UPDATED_EVENT, handleLocalUpdate);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [refreshGrievances]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        userRole,
        setUserRole: (role) => {
          setUserRole(role);
          if (role) {
            window.localStorage.setItem("civicpulse_user_role", role);
          } else {
            window.localStorage.removeItem("civicpulse_user_role");
          }
        },
        userEmail,
        setUserEmail: (email) => {
          setUserEmail(email);
          if (email) {
            window.localStorage.setItem("civicpulse_user_email", email);
          } else {
            window.localStorage.removeItem("civicpulse_user_email");
          }
        },
        t: TRANSLATIONS[language],
        grievances,
        loadingGrievances,
        refreshGrievances,
        setGrievances,
        geminiConfigured,
        refreshGeminiStatus,
        nowMs,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
