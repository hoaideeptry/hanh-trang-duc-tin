import axios from 'axios';
import {
  AuthResponse,
  Journey,
  StageQuestion,
  CheckAnswerRequest,
  CheckAnswerResponse,
  CompleteStageRequest,
  CompleteStageResponse,
  ArenaQuestion,
  ArenaSubmitRequest,
  ArenaRecord,
  TnttBranch,
  AdminMetadata,
  AdminQuestion,
  AdminQuestionFilter,
  AdminDashboard,
  AdminUserListItem,
  CreateOrUpdateQuestion,
  PagedResult,
  ExcelImportResult,
  QuizFilterRequest,
  CreateQuizSessionRequest,
  CreateQuizSessionResponse,
  QuizSessionDetail,
  QuizSessionSummary,
  SubmitQuizResultRequest,
  QuizParticipantResult,
} from '@/types';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const baseURL = rawApiUrl ? `${rawApiUrl.replace(/\/+$/, '')}/api` : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Gắn token tự động vào header nếu đã đăng nhập
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor xử lý lỗi 401 hết hạn token
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAuthEndpoint = error.config.url?.includes('/auth/login') || error.config.url?.includes('/auth/register');
      if (!isAuthEndpoint) {
        localStorage.removeItem('token');
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth APIs ---
export const authApi = {
  login: async (data: { username: string; password: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },
  register: async (data: {
    username: string;
    password: string;
    saintName?: string;
    fullName: string;
    branch?: TnttBranch;
  }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  },
  me: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data: {
    saintName?: string;
    fullName: string;
    branch?: TnttBranch;
  }) => {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },
};

// --- Game Journey APIs ---
export const gameApi = {
  getJourneys: async (): Promise<Journey[]> => {
    const res = await api.get<Journey[]>('/journeys');
    return res.data;
  },
  getStageQuestions: async (stageId: string, branch?: TnttBranch | null): Promise<StageQuestion[]> => {
    const params: Record<string, unknown> = {};
    if (branch !== null && branch !== undefined) params.branch = branch;
    const res = await api.get<StageQuestion[]>(`/stages/${stageId}/questions`, { params });
    return res.data;
  },
  checkAnswer: async (stageId: string, data: CheckAnswerRequest): Promise<CheckAnswerResponse> => {
    const res = await api.post<CheckAnswerResponse>(`/stages/${stageId}/check-answer`, data);
    return res.data;
  },
  completeStage: async (stageId: string, data: CompleteStageRequest): Promise<CompleteStageResponse> => {
    const res = await api.post<CompleteStageResponse>(`/stages/${stageId}/complete`, data);
    return res.data;
  },
};

// --- Arena APIs ---
export const arenaApi = {
  getQuestions: async (branch?: TnttBranch | null, count: number = 10): Promise<ArenaQuestion[]> => {
    const params: Record<string, unknown> = { count };
    if (branch !== null && branch !== undefined) params.branch = branch;
    const res = await api.get<ArenaQuestion[]>('/arena/questions', { params });
    return res.data;
  },
  checkAnswer: async (data: CheckAnswerRequest): Promise<CheckAnswerResponse> => {
    const res = await api.post<CheckAnswerResponse>('/arena/check-answer', data);
    return res.data;
  },
  submitScore: async (data: ArenaSubmitRequest): Promise<ArenaRecord> => {
    const res = await api.post<ArenaRecord>('/arena/submit', data);
    return res.data;
  },
  getLeaderboard: async (branch?: TnttBranch | null, top: number = 10): Promise<ArenaRecord[]> => {
    const params: Record<string, unknown> = { top };
    if (branch !== null && branch !== undefined) params.branch = branch;
    const res = await api.get<ArenaRecord[]>('/arena/leaderboard', { params });
    return res.data;
  },
};

// --- Admin APIs ---
export const adminApi = {
  getMetadata: async (): Promise<AdminMetadata> => {
    const res = await api.get<AdminMetadata>('/admin/metadata');
    return res.data;
  },
  getQuestions: async (filter: AdminQuestionFilter): Promise<PagedResult<AdminQuestion>> => {
    const res = await api.get<PagedResult<AdminQuestion>>('/admin/questions', { params: filter });
    return res.data;
  },
  getQuestion: async (id: string): Promise<AdminQuestion> => {
    const res = await api.get<AdminQuestion>(`/admin/questions/${id}`);
    return res.data;
  },
  createQuestion: async (data: CreateOrUpdateQuestion): Promise<AdminQuestion> => {
    const res = await api.post<AdminQuestion>('/admin/questions', data);
    return res.data;
  },
  updateQuestion: async (id: string, data: CreateOrUpdateQuestion): Promise<AdminQuestion> => {
    const res = await api.put<AdminQuestion>(`/admin/questions/${id}`, data);
    return res.data;
  },
  deleteQuestion: async (id: string): Promise<void> => {
    await api.delete(`/admin/questions/${id}`);
  },
  toggleShuffle: async (id: string, allowShuffle: boolean): Promise<void> => {
    await api.patch(`/admin/questions/${id}/toggle-shuffle`, allowShuffle, {
      headers: { 'Content-Type': 'application/json' },
    });
  },
  toggleActive: async (id: string, isActive: boolean): Promise<void> => {
    await api.patch(`/admin/questions/${id}/toggle-active`, isActive, {
      headers: { 'Content-Type': 'application/json' },
    });
  },
  downloadTemplate: async (): Promise<Blob> => {
    const res = await api.get('/admin/questions/template', {
      responseType: 'blob',
    });
    return res.data;
  },
  importExcel: async (file: File): Promise<ExcelImportResult> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<ExcelImportResult>('/admin/questions/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  createLesson: async (data: {
    gradeId: string;
    lessonNumber: number;
    title: string;
    summaryContent?: string;
  }) => {
    const res = await api.post('/admin/lessons', data);
    return res.data;
  },
  updateLesson: async (
    id: string,
    data: { gradeId: string; lessonNumber: number; title: string; summaryContent?: string }
  ) => {
    const res = await api.put(`/admin/lessons/${id}`, data);
    return res.data;
  },
  deleteLesson: async (id: string): Promise<void> => {
    await api.delete(`/admin/lessons/${id}`);
  },
  downloadLessonTemplate: async (): Promise<Blob> => {
    const res = await api.get('/admin/lessons/template', {
      responseType: 'blob',
    });
    return res.data;
  },
  importLessonsExcel: async (gradeId: string, file: File): Promise<ExcelImportResult> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<ExcelImportResult>('/admin/lessons/import', formData, {
      params: { gradeId },
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  createUser: async (data: {
    username: string;
    password: string;
    saintName?: string;
    fullName: string;
    role: number;
    branch?: TnttBranch;
  }) => {
    const res = await api.post('/admin/users', data);
    return res.data;
  },
  getDashboard: async (): Promise<AdminDashboard> => {
    const res = await api.get<AdminDashboard>('/admin/dashboard');
    return res.data;
  },
  getUsers: async (): Promise<AdminUserListItem[]> => {
    const res = await api.get<AdminUserListItem[]>('/admin/users');
    return res.data;
  },
  updateUserRole: async (id: string, role: number): Promise<void> => {
    await api.patch(`/admin/users/${id}/role`, role, {
      headers: { 'Content-Type': 'application/json' },
    });
  },
  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`/admin/users/${id}`);
  },
};

// --- Classroom Quiz (Quiz Tiết Học) APIs ---
export const quizApi = {
  countAvailable: async (filter: QuizFilterRequest): Promise<number> => {
    const res = await api.post<{ availableCount: number }>('/quiz/count-available', filter);
    return res.data.availableCount;
  },
  createSession: async (data: CreateQuizSessionRequest): Promise<CreateQuizSessionResponse> => {
    const res = await api.post<CreateQuizSessionResponse>('/quiz/sessions', data);
    return res.data;
  },
  getSession: async (roomCode: string): Promise<QuizSessionDetail> => {
    const res = await api.get<QuizSessionDetail>(`/quiz/sessions/${roomCode}`);
    return res.data;
  },
  checkAnswer: async (data: CheckAnswerRequest): Promise<CheckAnswerResponse> => {
    const res = await api.post<CheckAnswerResponse>('/quiz/check-answer', data);
    return res.data;
  },
  submitResult: async (
    roomCode: string,
    data: SubmitQuizResultRequest
  ): Promise<QuizParticipantResult[]> => {
    const res = await api.post<QuizParticipantResult[]>(`/quiz/sessions/${roomCode}/submit`, data);
    return res.data;
  },
  getLeaderboard: async (roomCode: string): Promise<QuizParticipantResult[]> => {
    const res = await api.get<QuizParticipantResult[]>(`/quiz/sessions/${roomCode}/leaderboard`);
    return res.data;
  },
  getSessions: async (): Promise<QuizSessionSummary[]> => {
    const res = await api.get<QuizSessionSummary[]>('/quiz/sessions');
    return res.data;
  },
  toggleSessionActive: async (id: string, isActive: boolean): Promise<void> => {
    await api.patch(`/quiz/sessions/${id}/toggle-active`, isActive, {
      headers: { 'Content-Type': 'application/json' },
    });
  },
  deleteSession: async (id: string): Promise<void> => {
    await api.delete(`/quiz/sessions/${id}`);
  },
};

export default api;
