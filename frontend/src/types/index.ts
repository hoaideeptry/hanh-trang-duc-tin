import { UserRole, TnttBranch, QuestionType, DifficultyLevel } from './enums';

export * from './enums';

export interface User {
  id: string;
  username: string;
  saintName?: string;
  fullName: string;
  role: UserRole | number;
  branch?: TnttBranch | number | null;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface Option {
  id: string;
  optionText: string;
}

export interface StageQuestion {
  id: string;
  content: string;
  questionType: QuestionType | number;
  difficulty: DifficultyLevel | number;
  bibleCitation?: string;
  options: Option[];
}

export interface StageSummary {
  id: string;
  orderIndex: number;
  title: string;
  bibleRef: string;
  iconKey: string;
  themeColor: string;
  isCompleted: boolean;
  bestScore: number;
  gemsEarned: number;
  totalQuestions: number;
}

export interface Journey {
  id: string;
  title: string;
  description: string;
  coverImageUrl?: string;
  orderIndex: number;
  isActive: boolean;
  totalStages: number;
  stages: StageSummary[];
}

export interface CheckAnswerRequest {
  questionId: string;
  selectedOptionId: string;
}

export interface CheckAnswerResponse {
  isCorrect: boolean;
  correctOptionId: string;
  explanation: string;
  bibleCitation?: string;
  livingWordTip?: string;
}

export interface CompleteStageRequest {
  score: number;
  gemsEarned: number;
}

export interface CompleteStageResponse {
  isCompleted: boolean;
  bestScore: number;
  gemsEarned: number;
  message: string;
}

export interface ArenaQuestion {
  id: string;
  content: string;
  questionType: QuestionType | number;
  difficulty: DifficultyLevel | number;
  bibleCitation?: string;
  options: Option[];
}

export interface ArenaSubmitRequest {
  playerName?: string;
  branch?: TnttBranch | number | null;
  score: number;
  correctCount: number;
  totalQuestions: number;
}

export interface ArenaRecord {
  id: string;
  playerName: string;
  branch?: TnttBranch | number | null;
  score: number;
  correctCount: number;
  totalQuestions: number;
  playedAt: string;
  isCurrentUser: boolean;
}

// --- Admin Metadata & Questions ---
export interface MetadataStage {
  id: string;
  orderIndex: number;
  title: string;
  bibleRef?: string;
}

export interface MetadataJourney {
  id: string;
  title: string;
  orderIndex: number;
  stages: MetadataStage[];
}

export interface MetadataLesson {
  id: string;
  lessonNumber: number;
  title: string;
}

export interface MetadataGrade {
  id: string;
  name: string;
  orderIndex: number;
  lessons: MetadataLesson[];
}

export interface EnumItem {
  name: string;
  value: string;
  description: string;
}

export interface AdminMetadata {
  journeys: MetadataJourney[];
  grades: MetadataGrade[];
  branches: EnumItem[];
  difficulties: EnumItem[];
  questionTypes: EnumItem[];
}

export interface AdminQuestionOption {
  id: string;
  optionText: string;
  isCorrect: boolean;
}

export interface AdminQuestion {
  id: string;
  content: string;
  questionType: QuestionType | number;
  difficulty: DifficultyLevel | number;
  branch?: TnttBranch | number | null;
  allowShuffleOptions: boolean;
  isActive: boolean;
  explanation: string;
  bibleCitation: string;
  livingWordTip: string;
  stageId?: string | null;
  stageTitle?: string | null;
  journeyId?: string | null;
  journeyTitle?: string | null;
  lessonId?: string | null;
  lessonTitle?: string | null;
  gradeId?: string | null;
  gradeName?: string | null;
  createdAt: string;
  createdByName?: string | null;
  options: AdminQuestionOption[];
}

export interface CreateOrUpdateOption {
  id?: string;
  optionText: string;
  isCorrect: boolean;
}

export interface CreateOrUpdateQuestion {
  content: string;
  questionType: QuestionType | number;
  difficulty: DifficultyLevel | number;
  branch?: TnttBranch | number | null;
  allowShuffleOptions: boolean;
  isActive?: boolean;
  explanation: string;
  bibleCitation: string;
  livingWordTip: string;
  stageId?: string | null;
  lessonId?: string | null;
  options: CreateOrUpdateOption[];
}

export interface AdminQuestionFilter {
  keyword?: string;
  journeyId?: string;
  stageId?: string;
  gradeId?: string;
  lessonId?: string;
  branch?: TnttBranch | number;
  difficulty?: DifficultyLevel | number;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ExcelImportResult {
  totalRows: number;
  successCount: number;
  failedCount: number;
  errors: string[];
}

// --- Classroom Quiz (Quiz Tiết Học) ---
export type QuizContentType = 'Catechism' | 'Parable';

export interface QuizFilterRequest {
  quizType: QuizContentType;
  gradeId?: string;
  lessonIds?: string[];
  stageIds?: string[];
}

export interface CreateQuizSessionRequest extends QuizFilterRequest {
  title?: string;
  requestedCount: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showAnswerImmediately: boolean;
  timePerQuestionSeconds: number;
}

export interface CreateQuizSessionResponse {
  sessionId: string;
  roomCode: string;
  title: string;
  quizType: string;
  requestedCount: number;
  actualCount: number;
  timePerQuestionSeconds: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showAnswerImmediately: boolean;
  warningMessage?: string | null;
}

export interface QuizSessionDetail {
  sessionId: string;
  roomCode: string;
  title: string;
  quizType: string;
  timePerQuestionSeconds: number;
  showAnswerImmediately: boolean;
  totalQuestions: number;
  questions: StageQuestion[];
}

export interface SubmitQuizResultRequest {
  playerName: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
}

export interface QuizParticipantResult {
  id: string;
  playerName: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface QuizSessionSummary {
  id: string;
  roomCode: string;
  title: string;
  quizType: string;
  questionCount: number;
  timePerQuestionSeconds: number;
  showAnswerImmediately: boolean;
  isActive: boolean;
  createdAt: string;
  participantCount: number;
}

export interface DashboardActivity {
  title: string;
  subtitle: string;
  type: string;
  timestamp: string;
}

export interface AdminDashboard {
  activeStudentsThisWeek: number;
  activeGlvThisWeek: number;
  totalStudents: number;
  totalGlv: number;
  totalQuestions: number;
  activeQuestions: number;
  totalQuizSessions: number;
  quizPlaysThisWeek: number;
  arenaPlaysThisWeek: number;
  recentActivities: DashboardActivity[];
}

export interface AdminUserListItem {
  id: string;
  username: string;
  saintName: string;
  fullName: string;
  role: number;
  branch?: TnttBranch | number | null;
  createdAt: string;
}
