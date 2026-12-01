import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { type RegisterInput, type SiteUser, userService } from "./user.service";

const TOKEN_KEY = "userToken";

interface UserAuthContextType {
  user: SiteUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => void;
}

const UserAuthContext = createContext<UserAuthContextType | undefined>(undefined);

export function UserAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SiteUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }
    userService
      .me()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const finish = ({ token, ...profile }: SiteUser & { token: string }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(profile);
  };

  const login = async (email: string, password: string) =>
    finish(await userService.login(email, password));

  const register = async (data: RegisterInput) => finish(await userService.register(data));

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <UserAuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const ctx = useContext(UserAuthContext);
  if (!ctx) throw new Error("useUserAuth must be used within UserAuthProvider");
  return ctx;
}
