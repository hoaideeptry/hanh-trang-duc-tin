import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ArrowLeft,
  FileSpreadsheet,
  Download,
  Upload,
  Plus,
  Trash2,
  Edit3,
  Shuffle,
  Search,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Sparkles,
  BookOpen,
  ClipboardList,
  Menu,
  Users,
  LayoutDashboard,
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { QuizConfigurator } from './QuizConfigurator';
import { LessonManager } from './LessonManager';
import { QuizSessionManager } from './QuizSessionManager';
import { DashboardTab } from './DashboardTab';
import { UserManagerTab } from './UserManagerTab';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { adminApi } from '@/services/api';
import {
  AdminMetadata,
  AdminQuestion,
  AdminQuestionFilter,
  CreateOrUpdateQuestion,
  ExcelImportResult,
  TnttBranch,
  DifficultyLevel,
  QuestionType,
  getBranchShortName,
  getDifficultyName,
} from '@/types';

export function AdminPage() {
  const { isAdminOrGLV } = useAuth();
  const { playClick, playCorrect, playWrong } = useSound();

  // Kiểm tra phân quyền: nếu không phải Admin hoặc GLV -> quay về trang chủ
  if (!isAdminOrGLV) {
    return <Navigate to="/" replace />;
  }

  // Tab Quản trị: Dashboard | Bộ câu hỏi | Tạo Quiz tiết học | Quản lý phòng Quiz | Quản lý Bài học | Quản lý Tài khoản
  const [activeTab, setActiveTab] = useState<'dashboard' | 'questions' | 'quiz' | 'sessions' | 'lessons' | 'users'>('dashboard');

  // Dark Mode toàn hệ thống & Mobile Sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isDark } = useTheme();

  // Siêu dữ liệu danh mục
  const [metadata, setMetadata] = useState<AdminMetadata | null>(null);

  // Bộ lọc danh sách câu hỏi
  const [filter, setFilter] = useState<AdminQuestionFilter>({
    keyword: '',
    stageId: undefined,
    journeyId: undefined,
    branch: undefined,
    difficulty: undefined,
    page: 1,
    pageSize: 8,
  });

  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);

  // Import / Export Excel States
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ExcelImportResult | null>(null);

  // Modal Thêm / Sửa câu hỏi
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<AdminQuestion | null>(null);

  // Form State
  const [formContent, setFormContent] = useState('');
  const [formBranch, setFormBranch] = useState<TnttBranch>(TnttBranch.ThieuNhi);
  const [formDifficulty, setFormDifficulty] = useState<DifficultyLevel>(DifficultyLevel.Easy);
  const [formAllowShuffle, setFormAllowShuffle] = useState(true);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formStageId, setFormStageId] = useState<string>('');
  const [formExplanation, setFormExplanation] = useState('');
  const [formBibleCitation, setFormBibleCitation] = useState('');
  const [formLivingWordTip, setFormLivingWordTip] = useState('');
  const [formOptions, setFormOptions] = useState([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  // Tải Metadata một lần khi mở trang
  const loadMeta = async () => {
    try {
      const data = await adminApi.getMetadata();
      setMetadata(data);
    } catch (err) {
      console.error('Lỗi tải metadata:', err);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  // Tải danh sách câu hỏi khi filter thay đổi
  const fetchQuestions = async () => {
    setIsLoadingQuestions(true);
    try {
      const data = await adminApi.getQuestions(filter);
      setQuestions(data.items);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Lỗi tải câu hỏi:', err);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [filter.page, filter.pageSize, filter.stageId, filter.branch, filter.difficulty, filter.isActive]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFilter((prev) => ({ ...prev, page: 1 }));
    fetchQuestions();
  };

  // 1. Tải file Excel mẫu
  const handleDownloadTemplate = async () => {
    playClick();
    setIsExporting(true);
    try {
      const blob = await adminApi.downloadTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'HanhTrangDucTin_MauNhapCauHoi.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      playCorrect();
    } catch (err) {
      console.error('Lỗi tải file mẫu:', err);
      playWrong();
      alert('Không thể tải file mẫu. Vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Upload file Excel
  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    playClick();
    setIsImporting(true);
    setImportResult(null);

    try {
      const result = await adminApi.importExcel(file);
      setImportResult(result);
      if (result.successCount > 0) {
        playCorrect();
        fetchQuestions();
      } else {
        playWrong();
      }
    } catch (err: unknown) {
      playWrong();
      console.error('Lỗi import Excel:', err);
      alert('Có lỗi xảy ra khi xử lý file Excel. Vui lòng kiểm tra lại định dạng file.');
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  // 3. Toggle xáo trộn nhanh
  const handleToggleShuffle = async (q: AdminQuestion) => {
    playClick();
    try {
      const newShuffle = !q.allowShuffleOptions;
      await adminApi.toggleShuffle(q.id, newShuffle);
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? { ...item, allowShuffleOptions: newShuffle } : item))
      );
    } catch (err) {
      console.error('Lỗi cập nhật xáo trộn:', err);
    }
  };

  // 3.1. Toggle trạng thái hiển thị (IsActive)
  const handleToggleActive = async (q: AdminQuestion) => {
    playClick();
    try {
      const newActive = !q.isActive;
      await adminApi.toggleActive(q.id, newActive);
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? { ...item, isActive: newActive } : item))
      );
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái hiển thị:', err);
    }
  };

  // 4. Xóa câu hỏi
  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng đề?')) return;
    playClick();
    try {
      await adminApi.deleteQuestion(id);
      fetchQuestions();
    } catch (err) {
      console.error('Lỗi xóa câu hỏi:', err);
    }
  };

  // 5. Mở Modal Thêm mới hoặc Sửa
  const openCreateModal = () => {
    setEditingQuestion(null);
    setFormContent('');
    setFormBranch(TnttBranch.ThieuNhi);
    setFormDifficulty(DifficultyLevel.Easy);
    setFormAllowShuffle(true);
    setFormIsActive(true);
    setFormStageId(metadata?.journeys[0]?.stages[0]?.id || '');
    setFormExplanation('');
    setFormBibleCitation('');
    setFormLivingWordTip('');
    setFormOptions([
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ]);
    setFormError(null);
    setIsFormModalOpen(true);
    playClick();
  };

  const openEditModal = (q: AdminQuestion) => {
    setEditingQuestion(q);
    setFormContent(q.content);
    setFormBranch(q.branch !== null && q.branch !== undefined ? Number(q.branch) : TnttBranch.ThieuNhi);
    setFormDifficulty(Number(q.difficulty));
    setFormAllowShuffle(q.allowShuffleOptions);
    setFormIsActive(q.isActive);
    setFormStageId(q.stageId || '');
    setFormExplanation(q.explanation || '');
    setFormBibleCitation(q.bibleCitation || '');
    setFormLivingWordTip(q.livingWordTip || '');

    const opts = q.options.map((o) => ({ text: o.optionText, isCorrect: o.isCorrect }));
    while (opts.length < 4) {
      opts.push({ text: '', isCorrect: false });
    }
    setFormOptions(opts);
    setFormError(null);
    setIsFormModalOpen(true);
    playClick();
  };

  // 6. Lưu Form Thêm / Sửa
  const handleSaveQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formContent.trim()) {
      setFormError('Nội dung câu hỏi không được để trống.');
      return;
    }

    const filledOpts = formOptions.filter((o) => o.text.trim().length > 0);
    if (filledOpts.length < 2) {
      setFormError('Phải có ít nhất 2 phương án trả lời.');
      return;
    }

    if (!filledOpts.some((o) => o.isCorrect)) {
      setFormError('Vui lòng chọn 1 phương án là đáp án đúng.');
      return;
    }

    const payload: CreateOrUpdateQuestion = {
      content: formContent.trim(),
      questionType: QuestionType.MultipleChoice,
      difficulty: formDifficulty,
      branch: formBranch,
      allowShuffleOptions: formAllowShuffle,
      isActive: formIsActive,
      explanation: formExplanation.trim(),
      bibleCitation: formBibleCitation.trim(),
      livingWordTip: formLivingWordTip.trim(),
      stageId: formStageId || null,
      lessonId: null,
      options: filledOpts.map((o) => ({
        optionText: o.text.trim(),
        isCorrect: o.isCorrect,
      })),
    };

    try {
      if (editingQuestion) {
        await adminApi.updateQuestion(editingQuestion.id, payload);
      } else {
        await adminApi.createQuestion(payload);
      }
      playCorrect();
      setIsFormModalOpen(false);
      fetchQuestions();
    } catch (err) {
      console.error('Lỗi lưu câu hỏi:', err);
      setFormError('Không thể lưu câu hỏi. Vui lòng kiểm tra lại dữ liệu.');
    }
  };

  const sidebarItems = [
    {
      id: 'dashboard' as const,
      label: 'Dashboard',
      subtitle: 'Tổng quan hoạt động trong tuần',
      icon: LayoutDashboard,
    },
    {
      id: 'questions' as const,
      label: 'Bộ Câu Hỏi & Excel',
      subtitle: 'Quản lý câu hỏi & nhập/xuất Excel',
      icon: FileSpreadsheet,
    },
    {
      id: 'quiz' as const,
      label: 'Tạo Quiz Tiết Học',
      subtitle: 'Cấu hình phòng Quiz kiểu Quizizz',
      icon: Sparkles,
    },
    {
      id: 'sessions' as const,
      label: 'Quản Lý Phòng Quiz',
      subtitle: 'Khóa/mở phòng & xem bảng điểm',
      icon: ClipboardList,
    },
    {
      id: 'lessons' as const,
      label: 'Quản Lý Khối & Bài Học',
      subtitle: 'Danh mục bài học & LessonId',
      icon: BookOpen,
    },
    {
      id: 'users' as const,
      label: 'Quản Lý Tài Khoản',
      subtitle: 'Danh sách tài khoản & phân quyền',
      icon: Users,
    },
  ];

  const activeMeta = sidebarItems.find((i) => i.id === activeTab) || sidebarItems[0];

  return (
    <div
      className={`min-h-[calc(100vh-4.5rem)] transition-colors duration-200 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#F4F7FB]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* OVERLAY MOBILE KHI MỞ SIDEBAR */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          />
        )}

        {/* CỘT TRÁI: LEFT SIDEBAR / TASKBAR */}
        <aside
          className={`fixed lg:sticky top-0 lg:top-24 left-0 z-50 lg:z-10 h-full lg:h-auto w-72 lg:w-64 flex-shrink-0 rounded-none lg:rounded-3xl border-r lg:border p-4 flex flex-col justify-between gap-6 shadow-xl lg:shadow-md transition-transform duration-200 ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${
            isDark
              ? 'bg-slate-900 border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          <div className="space-y-5">
            {/* Brand Sidebar */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span
                  className={`p-2 rounded-xl ${
                    isDark ? 'bg-blue-900/60 text-blue-300' : 'bg-blue-50 text-blue-900'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <h2
                    className={`font-title text-sm font-black leading-tight ${
                      isDark ? 'text-white' : 'text-blue-950'
                    }`}
                  >
                    Quản Trị Giáo Xứ
                  </h2>
                  <p
                    className={`text-[10px] font-semibold ${
                      isDark ? 'text-amber-400' : 'text-amber-700'
                    }`}
                  >
                    Ban Giáo Lý & GLV
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Menu Items */}
            <nav className="space-y-1.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      setActiveTab(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-xs font-title font-extrabold transition ${
                      isActive
                        ? isDark
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-blue-900 text-white shadow-sm'
                        : isDark
                        ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        : 'text-slate-600 hover:bg-amber-50 hover:text-blue-950'
                    }`}
                  >
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-amber-300' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer Sidebar */}
          <div className="space-y-2 pt-4 border-t border-slate-200/70">
            <Link
              to="/journey"
              onClick={playClick}
              className={`w-full px-3.5 py-2 rounded-xl border text-xs font-title font-bold flex items-center justify-center gap-2 transition ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-blue-900 hover:bg-slate-50'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Bản đồ</span>
            </Link>
          </div>
        </aside>

        {/* CỘT PHẢI: MAIN CONTENT AREA */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Header của Main Content */}
          <div
            className={`flex items-center justify-between gap-4 p-4 rounded-2xl border shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className={`lg:hidden p-2 rounded-xl border ${
                  isDark
                    ? 'bg-slate-800 border-slate-700 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1
                  className={`font-title text-lg md:text-xl font-black leading-tight ${
                    isDark ? 'text-white' : 'text-blue-950'
                  }`}
                >
                  {activeMeta.label}
                </h1>
                <p
                  className={`text-xs font-medium ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {activeMeta.subtitle}
                </p>
              </div>
            </div>
          </div>

      {activeTab === 'dashboard' ? (
        <DashboardTab />
      ) : activeTab === 'quiz' ? (
        <QuizConfigurator metadata={metadata} />
      ) : activeTab === 'sessions' ? (
        <QuizSessionManager />
      ) : activeTab === 'lessons' ? (
        <LessonManager metadata={metadata} onMetadataRefresh={loadMeta} />
      ) : activeTab === 'users' ? (
        <UserManagerTab />
      ) : (
        <>
      {/* KHU VỰC 1: IMPORT & EXPORT EXCEL BẰNG CLOSEDXML */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-4 border-amber-300 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h2 className="font-title text-lg font-extrabold text-blue-950">
              Soạn Thảo & Nhập Liệu Hàng Loạt Bằng Excel
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Tải file mẫu Excel chuẩn có sẵn định dạng 15 cột, soạn câu hỏi và tải lên để nhập tự động vào SQL Server cho các chặng Dụ ngôn hoặc các khối lớp Xuân Lộc.
          </p>
        </div>

        <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-2.5">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadTemplate}
            className="w-full py-2.5 px-4 btn-3d-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            {isExporting ? 'Đang xuất file...' : 'Tải File Excel Mẫu'}
          </button>

          <label className="w-full py-2.5 px-4 btn-3d-yellow text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md">
            <Upload className="w-4 h-4" />
            <span>{isImporting ? 'Đang nhập...' : 'Upload File Excel'}</span>
            <input
              type="file"
              accept=".xlsx"
              className="hidden"
              disabled={isImporting}
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {/* Báo cáo kết quả Import nếu có */}
      <AnimatePresence>
        {importResult && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-5 rounded-3xl border-2 space-y-3 ${
              importResult.failedCount === 0
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-title font-extrabold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Báo cáo kết quả nhập file Excel:</span>
              </div>
              <button
                onClick={() => setImportResult(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-4 text-xs font-bold">
              <span>Tổng dòng: {importResult.totalRows}</span>
              <span className="text-emerald-700">Thành công: {importResult.successCount} câu</span>
              {importResult.failedCount > 0 && (
                <span className="text-rose-600">Thất bại: {importResult.failedCount} dòng</span>
              )}
            </div>

            {importResult.errors.length > 0 && (
              <div className="bg-white/80 p-3 rounded-2xl border border-rose-200 text-xs text-rose-700 max-h-32 overflow-y-auto space-y-1 font-mono">
                {importResult.errors.map((err, i) => (
                  <p key={i}>⚠️ {err}</p>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* KHU VỰC 2: QUẢN LÝ DANH SÁCH CÂU HỎI */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200 space-y-5">
        {/* Thanh công cụ: Tìm kiếm, Bộ lọc & Nút Thêm mới */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Ô tìm kiếm */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm nội dung câu hỏi, trích dẫn Kinh Thánh..."
              value={filter.keyword}
              onChange={(e) => setFilter((prev) => ({ ...prev, keyword: e.target.value }))}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
            />
          </form>

          {/* Bộ lọc Chặng / Ngành */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Lọc Chặng */}
            <select
              value={filter.stageId || ''}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  stageId: e.target.value || undefined,
                  page: 1,
                }))
              }
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:outline-none"
            >
              <option value="">Tất cả các chặng (Dụ ngôn)</option>
              {metadata?.journeys[0]?.stages.map((st) => (
                <option key={st.id} value={st.id}>
                  Chặng {st.orderIndex}: {st.title}
                </option>
              ))}
            </select>

            {/* Lọc Khối Giáo Lý */}
            <select
              value={filter.branch !== undefined ? String(filter.branch) : ''}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  branch: e.target.value !== '' ? Number(e.target.value) : undefined,
                  page: 1,
                }))
              }
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:outline-none"
            >
              <option value="">Tất cả Khối Giáo Lý</option>
              <option value={TnttBranch.AuNhi}>Khối Xưng Tội</option>
              <option value={TnttBranch.ThieuNhi}>Khối Thêm Sức</option>
              <option value={TnttBranch.NghiaSi}>Khối Sống Đạo</option>
              <option value={TnttBranch.HiepSi}>Khối Vào Đời</option>
            </select>

            {/* Lọc Trạng Thái */}
            <select
              value={filter.isActive !== undefined ? String(filter.isActive) : ''}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  isActive: e.target.value !== '' ? e.target.value === 'true' : undefined,
                  page: 1,
                }))
              }
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:outline-none"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="true">Đang hiện</option>
              <option value="false">Đang ẩn</option>
            </select>

            {/* Nút Thêm Câu Hỏi */}
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-3d-yellow text-xs py-2 px-3.5 flex items-center gap-1.5 shadow-sm ml-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Câu Hỏi</span>
            </button>
          </div>
        </div>

        {/* Bảng dữ liệu câu hỏi */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-title font-bold">
                <th className="py-3 px-3 w-12 text-center">#</th>
                <th className="py-3 px-3 min-w-[280px]">Nội Dung Câu Hỏi</th>
                <th className="py-3 px-3 min-w-[120px]">Chặng / Dụ Ngôn</th>
                <th className="py-3 px-3 w-28">Khối / Độ Khó</th>
                <th className="py-3 px-3 w-28 text-center" title="Trạng thái hiển thị trong game">
                  Trạng Thái
                </th>
                <th className="py-3 px-3 w-28 text-center" title="Trộn thứ tự đáp án A/B/C/D">
                  Trộn Đáp Án
                </th>
                <th className="py-3 px-3 w-24 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoadingQuestions ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                    Đang tải danh sách câu hỏi...
                  </td>
                </tr>
              ) : questions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    Không tìm thấy câu hỏi nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                questions.map((q, idx) => (
                  <tr
                    key={q.id}
                    className={`transition group ${
                      !q.isActive ? 'opacity-60 bg-slate-50/70' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3 px-3 text-center text-slate-400 font-mono">
                      {((filter.page ?? 1) - 1) * (filter.pageSize ?? 8) + idx + 1}
                    </td>

                    <td className="py-3 px-3 space-y-1">
                      <p className="font-title font-bold text-blue-950 line-clamp-2 leading-snug">
                        {q.content}
                      </p>
                      {q.bibleCitation && (
                        <span className="text-[10px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200 inline-block">
                          📖 {q.bibleCitation}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      <span className="line-clamp-2">{q.stageTitle || 'Chung'}</span>
                    </td>

                    <td className="py-3 px-3 space-y-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-md block text-center">
                        {getBranchShortName(q.branch)}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 block text-center">
                        {getDifficultyName(q.difficulty)}
                      </span>
                    </td>

                    {/* Nút Toggle IsActive */}
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(q)}
                        title={
                          q.isActive
                            ? 'Đang hiện (Click để ẩn khỏi game)'
                            : 'Đang ẩn (Click để hiện lại trong game)'
                        }
                        className={`p-1.5 rounded-xl border text-xs font-title font-bold inline-flex items-center gap-1 transition ${
                          q.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-slate-100 text-slate-500 border-slate-300'
                        }`}
                      >
                        {q.isActive ? (
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>{q.isActive ? 'Đang hiện' : 'Đang ẩn'}</span>
                      </button>
                    </td>

                    {/* Nút Toggle AllowShuffleOptions */}
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleShuffle(q)}
                        title={
                          q.allowShuffleOptions
                            ? 'Đang bật xáo trộn (Click để tắt nếu có câu Cả A và B)'
                            : 'Đang cố định thứ tự đáp án (Click để bật)'
                        }
                        className={`p-1.5 rounded-xl border text-xs font-title font-bold inline-flex items-center gap-1 transition ${
                          q.allowShuffleOptions
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
                        }`}
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        <span>{q.allowShuffleOptions ? 'Bật' : 'Tắt'}</span>
                      </button>
                    </td>

                    {/* Nút Sửa / Xóa */}
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(q)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition"
                          title="Sửa câu hỏi"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Xóa câu hỏi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Thanh phân trang */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Tổng cộng <strong>{totalCount}</strong> câu hỏi
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={(filter.page ?? 1) <= 1}
                onClick={() => setFilter((prev) => ({ ...prev, page: (prev.page ?? 1) - 1 }))}
                className="p-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-slate-700">
                Trang {filter.page ?? 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={(filter.page ?? 1) >= totalPages}
                onClick={() => setFilter((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }))}
                className="p-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
        </>
      )}

      {/* MODAL THÊM / SỬA CÂU HỎI */}
      <AnimatePresence>
        {isFormModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-amber-300 my-8 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="font-title text-xl font-black text-blue-950">
                {editingQuestion ? 'Chỉnh Sửa Câu Hỏi' : 'Thêm Câu Hỏi Mới'}
              </h2>

              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  ⚠️ {formError}
                </div>
              )}

              <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
                {/* Nội dung câu hỏi */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nội dung câu hỏi <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="VD: Trong Dụ ngôn Người Gieo Giống, hạt giống tượng trưng cho điều gì?"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
                  />
                </div>

                {/* 4 Đáp án A, B, C, D */}
                <div className="space-y-2">
                  <label className="block font-bold text-slate-700">
                    Các phương án trả lời & Chọn đáp án đúng <span className="text-rose-500">*</span>:
                  </label>
                  {formOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-amber-100 font-title font-extrabold flex items-center justify-center flex-shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <input
                        type="text"
                        placeholder={`Nội dung lựa chọn ${String.fromCharCode(65 + idx)}...`}
                        value={opt.text}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormOptions((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, text: val } : item))
                          );
                        }}
                        className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                      <label className="flex items-center gap-1 cursor-pointer font-bold text-emerald-800 bg-emerald-50 px-2 py-1.5 rounded-xl border border-emerald-200">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={opt.isCorrect}
                          onChange={() => {
                            setFormOptions((prev) =>
                              prev.map((item, i) => ({ ...item, isCorrect: i === idx }))
                            );
                          }}
                        />
                        <span>Đúng</span>
                      </label>
                    </div>
                  ))}
                </div>

                {/* Chặng Dụ ngôn & Ngành & Độ khó */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Chặng hành trình:</label>
                    <select
                      value={formStageId}
                      onChange={(e) => setFormStageId(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="">Không gán chặng</option>
                      {metadata?.journeys[0]?.stages.map((st) => (
                        <option key={st.id} value={st.id}>
                          Chặng {st.orderIndex}: {st.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Khối Giáo Lý:</label>
                    <select
                      value={formBranch}
                      onChange={(e) => setFormBranch(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value={TnttBranch.AuNhi}>Khối Xưng Tội (6-9t)</option>
                      <option value={TnttBranch.ThieuNhi}>Khối Thêm Sức (10-12t)</option>
                      <option value={TnttBranch.NghiaSi}>Khối Sống Đạo (13-15t)</option>
                      <option value={TnttBranch.HiepSi}>Khối Vào Đời (16-18t)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Độ khó:</label>
                    <select
                      value={formDifficulty}
                      onChange={(e) => setFormDifficulty(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value={DifficultyLevel.Easy}>Dễ</option>
                      <option value={DifficultyLevel.Medium}>Trung bình</option>
                      <option value={DifficultyLevel.Hard}>Khó</option>
                    </select>
                  </div>
                </div>

                {/* Bật/tắt trạng thái hiển thị & xáo trộn đáp án */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="activeCheck"
                      checked={formIsActive}
                      onChange={(e) => setFormIsActive(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                    />
                    <label htmlFor="activeCheck" className="font-bold text-emerald-950 cursor-pointer">
                      Kích hoạt hiển thị cho thiếu nhi chơi
                    </label>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="shuffleCheck"
                      checked={formAllowShuffle}
                      onChange={(e) => setFormAllowShuffle(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded cursor-pointer"
                    />
                    <div>
                      <label htmlFor="shuffleCheck" className="font-bold text-amber-950 cursor-pointer block">
                        Cho phép xáo trộn đáp án
                      </label>
                      <span className="text-[10px] text-slate-500 block">
                        (Bỏ tích nếu có "Cả A và B")
                      </span>
                    </div>
                  </div>
                </div>

                {/* Trích dẫn & Giải thích & Gợi ý sống */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Dẫn chiếu Kinh Thánh:</label>
                  <input
                    type="text"
                    value={formBibleCitation}
                    onChange={(e) => setFormBibleCitation(e.target.value)}
                    placeholder="VD: Mt 13, 1-23"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lời giải thích đức tin:</label>
                  <textarea
                    rows={2}
                    value={formExplanation}
                    onChange={(e) => setFormExplanation(e.target.value)}
                    placeholder="Giải thích tại sao đáp án đó là đúng..."
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gợi ý Sống Lời Chúa:</label>
                  <input
                    type="text"
                    value={formLivingWordTip}
                    onChange={(e) => setFormLivingWordTip(e.target.value)}
                    placeholder="VD: Chăm chú lắng nghe Lời Chúa trong Thánh lễ Chúa Nhật..."
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="flex-1 py-2.5 btn-3d-white text-xs font-bold"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 btn-3d-yellow text-xs font-bold"
                  >
                    {editingQuestion ? 'Cập Nhật Câu Hỏi' : 'Lưu Câu Hỏi Mới'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
