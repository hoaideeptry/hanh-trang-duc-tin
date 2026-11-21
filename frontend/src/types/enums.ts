// Khớp chính xác với enum C# từ Backend ASP.NET Core 10

export enum UserRole {
  Admin = 0,
  GLV = 1,
  ThieuNhi = 2,
}

export enum TnttBranch {
  AuNhi = 0,
  ThieuNhi = 1,
  NghiaSi = 2,
  HiepSi = 3,
}

export enum QuestionType {
  MultipleChoice = 0,
  FillInBlank = 1,
  TrueFalse = 2,
  Essay = 3,
}

export enum DifficultyLevel {
  Easy = 0,
  Medium = 1,
  Hard = 2,
}

// Helper chuẩn hóa branch sang number
function normalizeBranch(branch?: TnttBranch | number | string | null): number | null {
  if (branch === null || branch === undefined) return null;
  if (typeof branch === 'number') return branch;
  if (typeof branch === 'string') {
    const parsed = parseInt(branch, 10);
    if (!isNaN(parsed)) return parsed;
    const s = branch.toLowerCase().trim();
    if (s === 'aunhi' || s === 'xungtoi' || s.includes('xưng tội')) return TnttBranch.AuNhi;
    if (s === 'thieunhi' || s === 'themsuc' || s.includes('thêm sức')) return TnttBranch.ThieuNhi;
    if (s === 'nghiasi' || s === 'songdao' || s.includes('sống đạo')) return TnttBranch.NghiaSi;
    if (s === 'hiepsi' || s === 'vaodoi' || s.includes('vào đời')) return TnttBranch.HiepSi;
  }
  return null;
}

// Helpers chuyển đổi hiển thị tiếng Việt & màu sắc
export function getBranchName(branch?: TnttBranch | number | string | null): string {
  const b = normalizeBranch(branch);
  switch (b) {
    case TnttBranch.AuNhi:
      return 'Khối Xưng Tội (6-9 tuổi)';
    case TnttBranch.ThieuNhi:
      return 'Khối Thêm Sức (10-12 tuổi)';
    case TnttBranch.NghiaSi:
      return 'Khối Sống Đạo (13-15 tuổi)';
    case TnttBranch.HiepSi:
      return 'Khối Vào Đời (16-18 tuổi)';
    default:
      return 'Tất cả các Khối';
  }
}

export function getBranchShortName(branch?: TnttBranch | number | string | null): string {
  const b = normalizeBranch(branch);
  switch (b) {
    case TnttBranch.AuNhi:
      return 'Khối Xưng Tội';
    case TnttBranch.ThieuNhi:
      return 'Khối Thêm Sức';
    case TnttBranch.NghiaSi:
      return 'Khối Sống Đạo';
    case TnttBranch.HiepSi:
      return 'Khối Vào Đời';
    default:
      return 'Chung';
  }
}

export function getBranchBadgeColor(branch?: TnttBranch | number | string | null): string {
  const b = normalizeBranch(branch);
  switch (b) {
    case TnttBranch.AuNhi:
      return 'bg-amber-100 text-amber-800 border-amber-300';
    case TnttBranch.ThieuNhi:
      return 'bg-sky-100 text-sky-800 border-sky-300';
    case TnttBranch.NghiaSi:
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case TnttBranch.HiepSi:
      return 'bg-amber-900/10 text-amber-950 border-amber-900/30';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

export function getRoleName(role?: UserRole | number | string): string {
  let r: number | null = null;
  if (typeof role === 'number') r = role;
  else if (typeof role === 'string') {
    const parsed = parseInt(role, 10);
    if (!isNaN(parsed)) r = parsed;
    else if (role.toLowerCase() === 'admin') r = UserRole.Admin;
    else if (role.toLowerCase() === 'glv') r = UserRole.GLV;
    else r = UserRole.ThieuNhi;
  }

  switch (r) {
    case UserRole.Admin:
      return 'Quản trị viên (Admin)';
    case UserRole.GLV:
      return 'Giáo lý viên (GLV)';
    case UserRole.ThieuNhi:
    default:
      return 'Thiếu nhi';
  }
}

export function getDifficultyName(diff?: DifficultyLevel | number | string): string {
  let d: number | null = null;
  if (typeof diff === 'number') d = diff;
  else if (typeof diff === 'string') {
    const parsed = parseInt(diff, 10);
    if (!isNaN(parsed)) d = parsed;
    else if (diff.toLowerCase() === 'easy') d = DifficultyLevel.Easy;
    else if (diff.toLowerCase() === 'medium') d = DifficultyLevel.Medium;
    else if (diff.toLowerCase() === 'hard') d = DifficultyLevel.Hard;
  }

  switch (d) {
    case DifficultyLevel.Easy:
      return 'Dễ';
    case DifficultyLevel.Medium:
      return 'Trung bình';
    case DifficultyLevel.Hard:
      return 'Khó';
    default:
      return 'Dễ';
  }
}
