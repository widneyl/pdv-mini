import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { UserRole } from "@/model/user";
import type { SafeUser } from "@/services/userService";
import { setActiveEmployeeId } from "@/services/employeeSession";

const STORAGE_KEY = "pdv-mini:employee";

interface SessionContextValue {
  employee: SafeUser | null;
  role: UserRole | null;
  isManager: boolean;
  loading: boolean;
  setEmployee: (employee: SafeUser) => Promise<void>;
  clearSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [employee, setEmployeeState] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active || !raw) return;
        const stored = JSON.parse(raw) as SafeUser;
        setEmployeeState(stored);
        setActiveEmployeeId(stored.id);
      } catch {
        // sessão inválida é descartada
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const setEmployee = useCallback(async (next: SafeUser) => {
    setEmployeeState(next);
    setActiveEmployeeId(next.id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const clearSession = useCallback(async () => {
    setEmployeeState(null);
    setActiveEmployeeId(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const role = employee?.type ?? null;

  return (
    <SessionContext.Provider
      value={{
        employee,
        role,
        isManager: role === UserRole.MANAGER,
        loading,
        setEmployee,
        clearSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used within SessionProvider");
  return context;
}
