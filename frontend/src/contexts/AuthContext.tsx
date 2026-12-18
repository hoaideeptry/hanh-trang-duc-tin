import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, TnttBranch, UserRole } from '@/types';
import { authApi } from '@/services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  register: (data: {
    username: string;
    password: string;
    saintName?: string;
    fullName: string;
    branch?: TnttBranch;
  }) => Promise<void>;
  updateProfile: (data: {
    saintName?: string;
    fullName: string;
    branch?: TnttBranch;
  }) => Promise<void>;
  logout: () => void;

  // Chế độ Khách (Guest Mode)
  guestName: string;
  guestBranch: TnttBranch;
  guestCompletedStages: string[];
  guestGems: number;
  guestStageScores: Record<string, number>;
  setGuestName: (name: string) => void;
  setGuestBranch: (branch: TnttBranch) => void;
  recordGuestStageCompletion: (stageId: string, score: number, gems: number) => void;
  resetGuestProgress: () => void;

  // Tiện ích
  displayName: string;
  currentBranch: TnttBranch;
  isAdminOrGLV: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Guest State từ localStorage
  const [guestName, setGuestNameState] = useState<string>(() => {
    return localStorage.getItem('guest_player_name') || 'Luce Tí Hon';
  });

  const [guestBranch, setGuestBranchState] = useState<TnttBranch>(() => {
    const b = localStorage.getItem('guest_branch');
    return b !== null ? Number(b) : TnttBranch.ThieuNhi;
  });

  const [guestCompletedStages, setGuestCompletedStages] = useState<string[]>(() => {
    const saved = localStorage.getItem('guest_completed_stages');
    return saved ? JSON.parse(saved) : [];
  });

  const [guestGems, setGuestGems] = useState<number>(() => {
    const g = localStorage.getItem('guest_gems');
    return g ? parseInt(g, 10) : 0;
  });

  const [guestStageScores, setGuestStageScores] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('guest_stage_scores');
    return saved ? JSON.parse(saved) : {};
  });

  // Kiểm tra token khi khởi động
  useEffect(() => {
    async function checkAuth() {
      const savedToken = localStorage.getItem('token');
      if (savedToken) {
        try {
          const userData = await authApi.me();
          setUser(userData);
          localStorage.setItem('user_profile', JSON.stringify(userData));
        } catch {
          // Token không hợp lệ hoặc hết hạn
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user_profile');
        }
      }
      setIsLoading(false);
    }
    checkAuth();
  }, []);

  const login = async (credentials: { username: string; password: string }) => {
    const res = await authApi.login(credentials);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user_profile', JSON.stringify(res.user));
  };

  const register = async (data: {
    username: string;
    password: string;
    saintName?: string;
    fullName: string;
    branch?: TnttBranch;
  }) => {
    const res = await authApi.register(data);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user_profile', JSON.stringify(res.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user_profile');
  };

  const updateProfile = async (data: {
    saintName?: string;
    fullName: string;
    branch?: TnttBranch;
  }) => {
    const updatedUser = await authApi.updateProfile(data);
    setUser(updatedUser);
    localStorage.setItem('user_profile', JSON.stringify(updatedUser));
  };

  const setGuestName = (name: string) => {
    const finalName = name.trim() || 'Luce Tí Hon';
    setGuestNameState(finalName);
    localStorage.setItem('guest_player_name', finalName);
  };

  const setGuestBranch = (branch: TnttBranch) => {
    setGuestBranchState(branch);
    localStorage.setItem('guest_branch', String(branch));
  };

  const recordGuestStageCompletion = (stageId: string, score: number, gems: number) => {
    setGuestCompletedStages((prev) => {
      const next = prev.includes(stageId) ? prev : [...prev, stageId];
      localStorage.setItem('guest_completed_stages', JSON.stringify(next));
      return next;
    });

    setGuestGems((prev) => {
      const next = prev + gems;
      localStorage.setItem('guest_gems', String(next));
      return next;
    });

    setGuestStageScores((prev) => {
      const currentBest = prev[stageId] || 0;
      const next = { ...prev, [stageId]: Math.max(currentBest, score) };
      localStorage.setItem('guest_stage_scores', JSON.stringify(next));
      return next;
    });
  };

  const resetGuestProgress = () => {
    setGuestCompletedStages([]);
    setGuestGems(0);
    setGuestStageScores({});
    localStorage.removeItem('guest_completed_stages');
    localStorage.removeItem('guest_gems');
    localStorage.removeItem('guest_stage_scores');
  };

  const displayName = user
    ? user.saintName
      ? `${user.saintName} ${user.fullName}`
      : user.fullName
    : guestName;

  const currentBranch = user && user.branch !== null && user.branch !== undefined
    ? Number(user.branch)
    : guestBranch;

  const roleNum = user ? Number(user.role) : -1;
  const isAdminOrGLV = roleNum === UserRole.Admin || roleNum === UserRole.GLV;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        updateProfile,
        logout,
        guestName,
        guestBranch,
        guestCompletedStages,
        guestGems,
        guestStageScores,
        setGuestName,
        setGuestBranch,
        recordGuestStageCompletion,
        resetGuestProgress,
        displayName,
        currentBranch,
        isAdminOrGLV,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
