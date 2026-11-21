// Định nghĩa Types nền tảng cho Hành Trang Đức Tin

export type Role = 'Admin' | 'Catechist' | 'Student';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  gradeLevelId?: string;
  totalPoints: number;
  avatarUrl?: string;
}

export type QuestionType = 'MultipleChoice' | 'TrueFalse' | 'FillInBlank';

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect?: boolean; // Ẩn khi gửi xuống cho học sinh
}

export interface Question {
  id: string;
  content: string;
  type: QuestionType;
  gradeLevel: string; // VD: Khối Xưng Tội, Thêm Sức, Bao Đồng (Giáo phận Xuân Lộc)
  lessonNumber: number; // Bài số mấy
  explanation?: string; // Giải thích ý nghĩa câu Kinh Thánh/Giáo lý
  points: number;
  options: QuestionOption[];
}

export interface JourneyStage {
  id: number;
  title: string;
  description: string;
  requiredPoints: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  rewardChest: {
    title: string;
    description: string;
    holyQuote: string; // Câu Lời Chúa làm kim chỉ nam
  };
}
