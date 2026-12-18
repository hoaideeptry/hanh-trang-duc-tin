import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  Compass,
  CheckSquare,
  Square,
  Shuffle,
  Clock,
  Play,
  Copy,
  Check,
  AlertTriangle,
  Users,
  ExternalLink,
} from 'lucide-react';
import {
  AdminMetadata,
  QuizContentType,
  CreateQuizSessionResponse,
} from '@/types';
import { quizApi } from '@/services/api';
import { useSound } from '@/contexts/SoundContext';

interface QuizConfiguratorProps {
  metadata: AdminMetadata | null;
}

export function QuizConfigurator({ metadata }: QuizConfiguratorProps) {
  const navigate = useNavigate();
  const { playClick, playCorrect, playWrong } = useSound();

  const [quizType, setQuizType] = useState<QuizContentType>('Catechism');
  const [selectedGradeId, setSelectedGradeId] = useState<string>('');
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>([]);
  const [selectedStageIds, setSelectedStageIds] = useState<string[]>([]);

  const [title, setTitle] = useState<string>('');
  const [requestedCount, setRequestedCount] = useState<number>(10);
  const [timePerQuestion, setTimePerQuestion] = useState<number>(15);
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(true);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);
  const [showAnswerImmediately, setShowAnswerImmediately] = useState<boolean>(true);

  const [availableCount, setAvailableCount] = useState<number>(0);
  const [isCounting, setIsCounting] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [createdSession, setCreatedSession] = useState<CreateQuizSessionResponse | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Khởi tạo grade và stages mặc định khi có metadata
  useEffect(() => {
    if (!metadata) return;

    if (!selectedGradeId && metadata.grades.length > 0) {
      const gradeWithLessons =
        metadata.grades.find((g) => g.lessons.length > 0) || metadata.grades[0];
      setSelectedGradeId(gradeWithLessons.id);
      setSelectedLessonIds(gradeWithLessons.lessons.map((l) => l.id));
    }

    if (selectedStageIds.length === 0 && metadata.journeys[0]?.stages.length > 0) {
      setSelectedStageIds(metadata.journeys[0].stages.map((s) => s.id));
    }
  }, [metadata]);

  const currentGrade = metadata?.grades.find((g) => g.id === selectedGradeId);
  const currentLessons = currentGrade?.lessons || [];
  const currentStages = metadata?.journeys[0]?.stages || [];

  // Khi đổi Khối / Lớp, tự động chọn tất cả các bài của khối đó
  const handleGradeChange = (gradeId: string) => {
    playClick();
    setSelectedGradeId(gradeId);
    const grade = metadata?.grades.find((g) => g.id === gradeId);
    setSelectedLessonIds(grade ? grade.lessons.map((l) => l.id) : []);
    setCreatedSession(null);
  };

  const toggleLesson = (id: string) => {
    playClick();
    setSelectedLessonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCreatedSession(null);
  };

  const toggleStage = (id: string) => {
    playClick();
    setSelectedStageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCreatedSession(null);
  };

  // Đếm số câu hỏi khả dụng theo bộ lọc hiện tại
  useEffect(() => {
    let active = true;
    async function fetchCount() {
      if (quizType === 'Catechism' && !selectedGradeId) {
        setAvailableCount(0);
        return;
      }
      if (quizType === 'Catechism' && selectedLessonIds.length === 0) {
        setAvailableCount(0);
        return;
      }
      if (quizType === 'Parable' && selectedStageIds.length === 0) {
        setAvailableCount(0);
        return;
      }

      setIsCounting(true);
      try {
        const count = await quizApi.countAvailable({
          quizType,
          gradeId: quizType === 'Catechism' ? selectedGradeId || undefined : undefined,
          lessonIds: quizType === 'Catechism' ? selectedLessonIds : undefined,
          stageIds: quizType === 'Parable' ? selectedStageIds : undefined,
        });
        if (active) setAvailableCount(count);
      } catch (err) {
        console.error('Lỗi đếm câu hỏi Quiz:', err);
        if (active) setAvailableCount(0);
      } finally {
        if (active) setIsCounting(false);
      }
    }

    fetchCount();
    return () => {
      active = false;
    };
  }, [quizType, selectedGradeId, selectedLessonIds, selectedStageIds]);

  const handleCreateQuiz = async () => {
    playClick();
    setError(null);

    if (quizType === 'Catechism' && selectedLessonIds.length === 0) {
      setError('Vui lòng chọn ít nhất 1 bài học Giáo lý.');
      return;
    }
    if (quizType === 'Parable' && selectedStageIds.length === 0) {
      setError('Vui lòng chọn ít nhất 1 chặng Dụ ngôn Kinh Thánh.');
      return;
    }
    if (availableCount === 0) {
      setError('Không có câu hỏi nào đang bật (IsActive) phù hợp với điều kiện đã chọn.');
      return;
    }

    setIsCreating(true);
    try {
      const effectiveCount = Math.min(Math.max(1, requestedCount), availableCount);
      const res = await quizApi.createSession({
        title: title.trim() || undefined,
        quizType,
        gradeId: quizType === 'Catechism' ? selectedGradeId || undefined : undefined,
        lessonIds: quizType === 'Catechism' ? selectedLessonIds : undefined,
        stageIds: quizType === 'Parable' ? selectedStageIds : undefined,
        requestedCount: effectiveCount,
        shuffleQuestions,
        shuffleOptions,
        showAnswerImmediately,
        timePerQuestionSeconds: timePerQuestion,
      });
      setCreatedSession(res);
      playCorrect();
    } catch (err: unknown) {
      playWrong();
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { message?: string } } };
        setError(axErr.response?.data?.message || 'Không thể tạo phiên Quiz tiết học.');
      } else {
        setError('Đã xảy ra lỗi khi tạo phiên Quiz.');
      }
    } finally {
      setIsCreating(false);
    }
  };

  const shareUrl = createdSession
    ? `${window.location.origin}/quiz/${createdSession.roomCode}`
    : '';

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    playClick();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert(`Link phòng Quiz: ${shareUrl}`);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-2 border-sky-200 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-title font-extrabold text-xl text-blue-950 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Cấu Hình Tạo Quiz Tiết Học (Kiểu Quizizz)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Chọn nhanh bài học hoặc dụ ngôn, hệ thống sẽ tạo mã phòng 6 số & đường dẫn để thiếu nhi cùng tham gia ngay trong tiết học.
          </p>
        </div>
      </div>

      {/* BƯỚC 1: CHỌN LOẠI NỘI DUNG KIỂM TRA */}
      <div className="space-y-2">
        <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide">
          1. Chọn loại nội dung kiểm tra
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              playClick();
              setQuizType('Catechism');
              setCreatedSession(null);
            }}
            className={`p-4 rounded-2xl border-2 text-left transition flex items-center gap-3 ${
              quizType === 'Catechism'
                ? 'bg-amber-50 border-amber-400 shadow-sm'
                : 'bg-slate-50 border-slate-200 hover:border-amber-300'
            }`}
          >
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="font-title font-extrabold text-sm text-blue-950">
                Kiểm tra Giáo lý
              </p>
              <p className="text-[11px] text-slate-500">
                Chọn theo Khối / Lớp và nhiều Bài học (Giáo phận Xuân Lộc)
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setQuizType('Parable');
              setCreatedSession(null);
            }}
            className={`p-4 rounded-2xl border-2 text-left transition flex items-center gap-3 ${
              quizType === 'Parable'
                ? 'bg-sky-50 border-sky-400 shadow-sm'
                : 'bg-slate-50 border-slate-200 hover:border-sky-300'
            }`}
          >
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <p className="font-title font-extrabold text-sm text-blue-950">
                Kiểm tra Dụ ngôn Kinh Thánh
              </p>
              <p className="text-[11px] text-slate-500">
                Chọn một hoặc nhiều Chặng Dụ ngôn Nước Trời
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* BƯỚC 2: CHỌN KHỐI & BÀI HỌC HOẶC CHẶNG DỤ NGÔN */}
      {quizType === 'Catechism' ? (
        <div className="space-y-4 p-4 bg-amber-50/50 rounded-2xl border border-amber-200">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              2. Chọn Khối / Lớp Giáo lý:
            </label>
            <select
              value={selectedGradeId}
              onChange={(e) => handleGradeChange(e.target.value)}
              className="w-full md:w-80 px-3.5 py-2.5 text-sm bg-white border border-amber-300 rounded-xl font-bold text-blue-950 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {metadata?.grades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.lessons.length} bài)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-slate-700">
                3. Chọn Tên bài (có thể chọn nhiều bài cùng lúc):
              </label>
              {currentLessons.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setSelectedLessonIds(currentLessons.map((l) => l.id));
                      setCreatedSession(null);
                    }}
                    className="px-2.5 py-1 bg-white border border-amber-300 rounded-lg font-bold text-amber-800 hover:bg-amber-100 transition"
                  >
                    Chọn tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setSelectedLessonIds([]);
                      setCreatedSession(null);
                    }}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-100 transition"
                  >
                    Bỏ chọn tất cả
                  </button>
                </div>
              )}
            </div>

            {currentLessons.length === 0 ? (
              <div className="p-4 bg-white rounded-xl border border-amber-200 text-xs text-slate-500">
                Khối lớp này hiện chưa có bài học nào trong hệ thống.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {currentLessons.map((lesson) => {
                  const checked = selectedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => toggleLesson(lesson.id)}
                      className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition ${
                        checked
                          ? 'bg-white border-amber-400 text-blue-950 shadow-xs'
                          : 'bg-white/60 border-slate-200 text-slate-500 hover:bg-white'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      )}
                      <span className="line-clamp-1">{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3 p-4 bg-sky-50/50 rounded-2xl border border-sky-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-extrabold text-slate-700">
              2. Chọn Chặng / Dụ ngôn Kinh Thánh:
            </label>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedStageIds(currentStages.map((s) => s.id));
                  setCreatedSession(null);
                }}
                className="px-2.5 py-1 bg-white border border-sky-300 rounded-lg font-bold text-sky-800 hover:bg-sky-100 transition"
              >
                Chọn tất cả
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedStageIds([]);
                  setCreatedSession(null);
                }}
                className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Bỏ chọn tất cả
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {currentStages.map((st) => {
              const checked = selectedStageIds.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => toggleStage(st.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition ${
                    checked
                      ? 'bg-white border-sky-400 text-blue-950 shadow-xs'
                      : 'bg-white/60 border-slate-200 text-slate-500 hover:bg-white'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-sky-600 flex-shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="block truncate">{st.title}</span>
                    {st.bibleRef && (
                      <span className="text-[10px] text-slate-400 font-medium">{st.bibleRef}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* BƯỚC 3: SỐ LƯỢNG CÂU HỎI & TÙY CHỌN TIẾT HỌC */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Số lượng câu hỏi */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold text-slate-700">
              4. Số lượng câu hỏi:
            </label>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                availableCount > 0
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {isCounting ? 'Đang đếm...' : `Khả dụng: ${availableCount} câu`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[5, 10, 15, 20, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  playClick();
                  setRequestedCount(num);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-title font-extrabold border transition ${
                  requestedCount === num
                    ? 'bg-blue-900 text-white border-blue-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                }`}
              >
                {num} câu
              </button>
            ))}

            {availableCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setRequestedCount(availableCount);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-title font-extrabold border transition ${
                  requestedCount === availableCount
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                Tất cả ({availableCount})
              </button>
            )}

            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-xs text-slate-500 font-bold">Tùy chọn:</span>
              <input
                type="number"
                min={1}
                max={Math.max(1, availableCount)}
                value={requestedCount}
                onChange={(e) => setRequestedCount(Math.max(1, Number(e.target.value)))}
                className="w-16 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-xl font-bold text-center"
              />
            </div>
          </div>

          {!isCounting && availableCount > 0 && requestedCount > availableCount && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                Bộ câu hỏi hiện có <strong>{availableCount}</strong> câu thỏa điều kiện (ít hơn{' '}
                {requestedCount} câu yêu cầu). Khi tạo phòng, hệ thống sẽ tự động lấy tối đa{' '}
                <strong>{availableCount}</strong> câu.
              </span>
            </div>
          )}
        </div>

        {/* Tùy chọn tiết học */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
          <label className="block text-xs font-extrabold text-slate-700">
            5. Tùy chọn tiết học:
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tên tiết học (VD: Ôn tập Xưng Tội Bài 1-4)..."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-medium"
          />

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sky-600" />
              <span className="font-bold text-slate-600">Thời gian/câu:</span>
              <select
                value={timePerQuestion}
                onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                className="px-2 py-1 bg-white border border-slate-200 rounded-lg font-bold"
              >
                <option value={0}>Không tính giờ (Trình chiếu lớp học)</option>
                <option value={10}>10 giây</option>
                <option value={15}>15 giây</option>
                <option value={20}>20 giây</option>
                <option value={30}>30 giây</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
                className="w-4 h-4 text-sky-600 rounded"
              />
              <Shuffle className="w-3.5 h-3.5 text-sky-600" />
              <span>Trộn thứ tự câu hỏi</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
              <input
                type="checkbox"
                checked={shuffleOptions}
                onChange={(e) => setShuffleOptions(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded"
              />
              <span>Trộn thứ tự đáp án A/B/C/D</span>
            </label>
          </div>

          {/* Công tắc Hiển thị đáp án & giải thích ngay */}
          <div
            className={`p-3 rounded-xl border transition ${
              showAnswerImmediately
                ? 'bg-emerald-50/80 border-emerald-300'
                : 'bg-sky-50/80 border-sky-300'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-blue-950">
                  Hiển thị đáp án & giải thích ngay
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {showAnswerImmediately
                    ? 'Đang bật (Chế độ Ôn tập / Vui sau giờ học): Tô xanh/đỏ & hiện lời giải thích ngay sau mỗi câu để cùng trao đổi.'
                    : 'Đang tắt (Chế độ Kiểm tra): Không lộ đáp án đúng khi đang làm bài, chỉ tổng kết điểm ở cuối phiên.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showAnswerImmediately}
                onClick={() => {
                  playClick();
                  setShowAnswerImmediately((prev) => !prev);
                }}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                  showAnswerImmediately ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    showAnswerImmediately ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl font-bold">
          ⚠️ {error}
        </div>
      )}

      {/* NÚT TẠO PHÒNG & BẮT ĐẦU QUIZ */}
      <div className="flex justify-end">
        <button
          type="button"
          disabled={isCreating || availableCount === 0}
          onClick={handleCreateQuiz}
          className="px-6 py-3.5 btn-3d-yellow text-sm font-extrabold flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          <Play className="w-5 h-5" />
          <span>{isCreating ? 'Đang khởi tạo phòng...' : 'Tạo Phòng & Bắt Đầu Quiz'}</span>
        </button>
      </div>

      {/* KẾT QUẢ TẠO PHÒNG: MÃ PHÒNG 6 SỐ & LINK CHIA SẺ */}
      <AnimatePresence>
        {createdSession && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-300 rounded-3xl space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Phòng Quiz Tiết Học Đã Sẵn Sàng!
                </span>
                <h3 className="font-title font-black text-lg text-blue-950">
                  {createdSession.title} ({createdSession.actualCount} câu •{' '}
                  {createdSession.timePerQuestionSeconds}s/câu)
                </h3>
                {createdSession.warningMessage && (
                  <p className="text-xs text-amber-800 font-medium">
                    ℹ️ {createdSession.warningMessage}
                  </p>
                )}
              </div>

              <div className="bg-white px-5 py-3 rounded-2xl border-2 border-emerald-300 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  Mã Tham Gia
                </span>
                <span className="font-title text-3xl font-black tracking-widest text-emerald-700">
                  {createdSession.roomCode}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <div className="flex-1 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-600 truncate">
                {shareUrl}
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 py-2.5 bg-white border-2 border-sky-300 text-sky-900 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-sky-50 transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Đã copy link!' : 'Copy Link Chia Sẻ'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate(`/quiz/${createdSession.roomCode}`);
                }}
                className="px-5 py-2.5 btn-3d-blue text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Vào Màn Hình Chơi Ngay</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
