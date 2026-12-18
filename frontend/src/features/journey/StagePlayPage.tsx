import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  ArrowRight,
  Gem,
  Award,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { gameApi } from '@/services/api';
import { StageQuestion, CheckAnswerResponse } from '@/types';
import { LuceMascot, LuceMood } from '@/components/mascot/LuceMascot';

export function StagePlayPage() {
  const { stageId } = useParams<{ stageId: string }>();
  const navigate = useNavigate();
  const { currentBranch, isAuthenticated, recordGuestStageCompletion } = useAuth();
  const { playClick, playCorrect, playWrong, playVictory } = useSound();

  const [questions, setQuestions] = useState<StageQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Trạng thái câu hiện tại
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [answerResult, setAnswerResult] = useState<CheckAnswerResponse | null>(null);

  // Điểm số & thống kê phiên chơi
  const [correctCount, setCorrectCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Mascot trạng thái
  const [mascotMood, setMascotMood] = useState<LuceMood>('idle');
  const [mascotSpeech, setMascotSpeech] = useState<string>('Bạn hãy đọc kỹ câu hỏi và chọn đáp án đúng nhé!');

  // Tải danh sách câu hỏi
  useEffect(() => {
    async function loadQuestions() {
      if (!stageId) return;
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await gameApi.getStageQuestions(stageId, currentBranch);
        if (data.length === 0) {
          setLoadError('Chặng này hiện chưa có câu hỏi nào. Vui lòng quay lại sau.');
        } else {
          setQuestions(data);
          setCurrentIndex(0);
        }
      } catch (err) {
        console.error('Lỗi tải câu hỏi:', err);
        setLoadError('Không thể tải câu hỏi từ máy chủ. Vui lòng kiểm tra lại kết nối Backend.');
      } finally {
        setIsLoading(false);
      }
    }
    loadQuestions();
  }, [stageId, currentBranch]);

  const currentQ = questions[currentIndex];

  // Xử lý chọn đáp án
  const handleSelectOption = async (optionId: string) => {
    if (selectedOptionId || isChecking || !stageId || !currentQ) return;

    setSelectedOptionId(optionId);
    setIsChecking(true);
    playClick();

    try {
      const res = await gameApi.checkAnswer(stageId, {
        questionId: currentQ.id,
        selectedOptionId: optionId,
      });

      setAnswerResult(res);

      if (res.isCorrect) {
        playCorrect();
        setCorrectCount((prev) => prev + 1);
        setMascotMood('happy');
        setMascotSpeech('Chính xác rồi! Bạn giỏi quá đi!');
      } else {
        playWrong();
        setMascotMood('encourage');
        setMascotSpeech('Chưa đúng rồi! Đừng nản lòng, hãy xem gợi ý Lời Chúa bên dưới nhé!');
      }
    } catch (err) {
      console.error('Lỗi kiểm tra đáp án:', err);
    } finally {
      setIsChecking(false);
    }
  };

  // Chuyển sang câu tiếp theo hoặc kết thúc
  const handleNextQuestion = async () => {
    playClick();

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setAnswerResult(null);
      setMascotMood('idle');
      setMascotSpeech('Hãy tiếp tục chinh phục câu hỏi tiếp theo nhé!');
    } else {
      // Đã hoàn thành toàn bộ câu hỏi của chặng
      const finalCorrect = correctCount + (answerResult?.isCorrect ? 1 : 0);
      const score = finalCorrect * 100;
      const gems = finalCorrect * 50;

      setIsCompleted(true);
      playVictory();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      // Lưu kết quả chặng
      if (stageId) {
        if (isAuthenticated) {
          try {
            await gameApi.completeStage(stageId, { score, gemsEarned: gems });
          } catch (err) {
            console.error('Lỗi lưu tiến độ hoàn thành:', err);
          }
        } else {
          recordGuestStageCompletion(stageId, score, gems);
        }
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-8 space-y-6">
      {/* Thanh Header nhỏ & nút quay lại */}
      <div className="flex items-center justify-between">
        <Link
          to="/journey"
          onClick={playClick}
          className="inline-flex items-center gap-1.5 text-xs font-title font-bold text-slate-600 hover:text-blue-900 bg-white px-3.5 py-2 rounded-2xl border border-slate-200 shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại Bản đồ
        </Link>

        {questions.length > 0 && !isCompleted && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-title font-extrabold text-blue-900 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full">
              Câu {currentIndex + 1} / {questions.length}
            </span>
          </div>
        )}
      </div>

      {/* Loading & Lỗi */}
      {isLoading && (
        <div className="p-12 text-center bg-white rounded-3xl border-2 border-amber-200 shadow-lg">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="font-title font-bold text-blue-950 text-sm">Đang nạp câu hỏi Kinh Thánh...</p>
        </div>
      )}

      {loadError && (
        <div className="p-8 bg-rose-50 border-2 border-rose-300 rounded-3xl text-center space-y-3">
          <p className="text-rose-800 font-bold text-sm">⚠️ {loadError}</p>
          <Link to="/journey" className="inline-block py-2 px-5 btn-3d-yellow text-xs font-bold">
            Về Bản đồ Hành trình
          </Link>
        </div>
      )}

      {/* MÀN HÌNH CÂU HỎI */}
      {!isLoading && !loadError && currentQ && !isCompleted && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Linh vật Luce */}
          <div className="md:col-span-4 flex flex-col items-center text-center">
            <div className="bg-white/90 backdrop-blur-sm p-5 rounded-3xl border-2 border-amber-200 shadow-lg w-full flex flex-col items-center">
              <LuceMascot mood={mascotMood} speechText={mascotSpeech} size="md" />
              <div className="mt-3 pt-3 border-t border-slate-100 w-full flex items-center justify-around text-xs font-title font-bold">
                <span className="text-emerald-700">Đúng: {correctCount}</span>
                <span className="text-slate-400">•</span>
                <span className="text-amber-700">Còn lại: {questions.length - currentIndex}</span>
              </div>
            </div>
          </div>

          {/* Cột phải: Khung câu hỏi & Các đáp án */}
          <div className="md:col-span-8 space-y-4">
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-amber-300 space-y-5"
            >
              {/* Dẫn chiếu nếu có */}
              {currentQ.bibleCitation && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-50 border border-sky-200 text-sky-800 rounded-full text-xs font-title font-bold">
                  <BookOpen className="w-3.5 h-3.5" />
                  {currentQ.bibleCitation}
                </div>
              )}

              {/* Nội dung câu hỏi */}
              <h2 className="text-lg md:text-xl font-title font-extrabold text-blue-950 leading-relaxed">
                {currentQ.content}
              </h2>

              {/* Danh sách các lựa chọn A, B, C, D */}
              <div className="space-y-3 pt-2">
                {currentQ.options.map((opt, idx) => {
                  const optLetter = String.fromCharCode(65 + idx);
                  const isSelected = selectedOptionId === opt.id;
                  const isCorrectAnswer = answerResult && opt.id === answerResult.correctOptionId;
                  const isWrongAnswer = answerResult && isSelected && !answerResult.isCorrect;

                  let btnStyle =
                    'bg-slate-50 border-2 border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 text-slate-800';

                  if (answerResult) {
                    if (isCorrectAnswer) {
                      btnStyle = 'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 font-bold shadow-sm';
                    } else if (isWrongAnswer) {
                      btnStyle = 'bg-rose-100 border-2 border-rose-500 text-rose-950 font-bold shadow-sm';
                    } else {
                      btnStyle = 'bg-slate-50 border-2 border-slate-200 opacity-60 text-slate-500';
                    }
                  } else if (isSelected) {
                    btnStyle = 'bg-amber-100 border-2 border-amber-500 text-amber-950 font-bold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!!selectedOptionId || isChecking}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full text-left p-4 rounded-2xl transition flex items-center justify-between text-sm md:text-base font-medium select-none ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-xl bg-white border border-slate-300 font-title font-extrabold text-xs flex items-center justify-center flex-shrink-0 shadow-xs">
                          {optLetter}
                        </span>
                        <span className="leading-snug">{opt.optionText}</span>
                      </div>

                      {/* Icon Đúng / Sai */}
                      {answerResult && (
                        <div>
                          {isCorrectAnswer && <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                          {isWrongAnswer && <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* KHUNG GHI NHỚ & SỐNG LỜI CHÚA (Hiện ra sau khi chọn đáp án) */}
              <AnimatePresence>
                {answerResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 pt-5 border-t border-slate-100 space-y-4"
                  >
                    <div
                      className={`p-4 rounded-2xl border ${
                        answerResult.isCorrect
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                          : 'bg-amber-50/80 border-amber-200 text-amber-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2 font-title font-bold text-sm">
                        <HelpCircle className="w-4 h-4 text-amber-600" />
                        <span>Lời giải thích ý nghĩa:</span>
                      </div>
                      <p className="text-xs md:text-sm font-medium leading-relaxed">
                        {answerResult.explanation}
                      </p>

                      {answerResult.livingWordTip && (
                        <div className="mt-3 pt-2.5 border-t border-amber-200/60 text-xs space-y-1">
                          <span className="font-title font-bold text-amber-900 block flex items-center gap-1">
                            🌱 Gợi ý Sống Lời Chúa:
                          </span>
                          <p className="text-slate-700 italic">"{answerResult.livingWordTip}"</p>
                        </div>
                      )}
                    </div>

                    {/* Nút sang câu tiếp theo */}
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="w-full py-3.5 btn-3d-yellow text-sm font-extrabold flex items-center justify-center gap-2"
                    >
                      <span>
                        {currentIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Hoàn thành chặng'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      )}

      {/* MODAL TỔNG KẾT KHI HOÀN THÀNH CHẶNG */}
      <AnimatePresence>
        {isCompleted && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-amber-400 text-center space-y-5"
            >
              <div className="flex justify-center">
                <LuceMascot mood="happy" size="md" speechText="Tuyệt vời quá! Chúc mừng bạn đã hoàn thành chặng này!" />
              </div>

              <div className="space-y-1">
                <h3 className="font-title text-2xl font-black text-blue-950">
                  HOÀN THÀNH XUẤT SẮC!
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Bạn đã xuất sắc vượt qua các câu hỏi Dụ ngôn Nước Trời
                </p>
              </div>

              {/* Thống kê điểm & ngọc */}
              <div className="grid grid-cols-2 gap-3 py-2">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
                  <div className="flex items-center justify-center gap-1 text-xs text-amber-800 font-bold mb-1">
                    <Award className="w-4 h-4 text-amber-500" /> Điểm số
                  </div>
                  <span className="font-title text-2xl font-extrabold text-amber-950">
                    {correctCount * 100}
                  </span>
                </div>

                <div className="bg-pink-50 border border-pink-200 rounded-2xl p-3">
                  <div className="flex items-center justify-center gap-1 text-xs text-pink-800 font-bold mb-1">
                    <Gem className="w-4 h-4 text-pink-500" /> Ngọc thưởng
                  </div>
                  <span className="font-title text-2xl font-extrabold text-pink-950">
                    +{correctCount * 50}
                  </span>
                </div>
              </div>

              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 py-2 px-3 rounded-xl border border-emerald-200">
                ⭐ Đúng {correctCount}/{questions.length} câu hỏi • Chìa khóa chặng đã được lưu!
              </p>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate('/');
                }}
                className="w-full py-3.5 btn-3d-yellow text-sm font-bold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Trở Về Bản Đồ Hành Trình
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
