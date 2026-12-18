import { useState, useEffect, useRef, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Trophy,
  Flame,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Play,
  Users,
  Clock,
  Eye,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { quizApi } from '@/services/api';
import { QuizSessionDetail, QuizParticipantResult } from '@/types';
import { LuceMascot, LuceMood } from '@/components/mascot/LuceMascot';

export function QuizPlayPage() {
  const { roomCode: paramCode } = useParams<{ roomCode?: string }>();
  const navigate = useNavigate();
  const { displayName } = useAuth();
  const { playClick, playCorrect, playWrong, playVictory } = useSound();

  // Màn hình: 'join' | 'ready' | 'playing' | 'result'
  const [step, setStep] = useState<'join' | 'ready' | 'playing' | 'result'>(
    paramCode ? 'ready' : 'join'
  );

  const [roomInput, setRoomInput] = useState(paramCode || '');
  const [playerName, setPlayerName] = useState(displayName);
  const [session, setSession] = useState<QuizSessionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gameplay state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [checkedResult, setCheckedResult] = useState<{
    isCorrect: boolean;
    correctOptionId: string;
    explanation?: string;
    bibleCitation?: string;
    livingWordTip?: string;
  } | null>(null);

  const [timeLeft, setTimeLeft] = useState(15);
  const [leaderboard, setLeaderboard] = useState<QuizParticipantResult[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [mascotMood, setMascotMood] = useState<LuceMood>('idle');
  const [mascotSpeech, setMascotSpeech] = useState<string>(
    'Chào mừng bạn đến với Quiz Tiết Học! Nhập mã phòng để cùng thi đua nhé!'
  );

  useEffect(() => {
    if (paramCode) {
      loadRoom(paramCode);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, [paramCode]);

  const loadRoom = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    setIsLoading(true);
    setError(null);
    try {
      const data = await quizApi.getSession(cleanCode);
      setSession(data);
      setTimeLeft(data.timePerQuestionSeconds);
      setStep('ready');
      setMascotMood('happy');
      setMascotSpeech(`Phòng "${data.title}" sẵn sàng! Bấm Bắt đầu để làm bài ngay!`);
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { message?: string } } };
        setError(axErr.response?.data?.message || 'Không tìm thấy phòng Quiz này.');
      } else {
        setError('Không thể kết nối đến máy chủ.');
      }
      setStep('join');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    playClick();
    const cleanCode = roomInput.trim().toUpperCase();
    if (!cleanCode) return;
    navigate(`/quiz/${cleanCode}`);
  };

  const handleStartQuiz = () => {
    if (!session || session.questions.length === 0) return;
    playClick();
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setSelectedOptionId(null);
    setCheckedResult(null);
    setTimeLeft(session.timePerQuestionSeconds);
    setStep('playing');
    setMascotMood('idle');
    setMascotSpeech('Câu số 1 bắt đầu! Cố gắng trả lời thật nhanh và chính xác nhé!');
  };

  // Đếm ngược mỗi câu (chỉ chạy khi timePerQuestionSeconds > 0)
  useEffect(() => {
    if (
      step !== 'playing' ||
      selectedOptionId ||
      !session ||
      session.timePerQuestionSeconds <= 0
    ) {
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [step, currentIndex, selectedOptionId, session]);

  const handleTimeOut = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setSelectedOptionId('TIMEOUT');
    setCheckedResult(null);
    setCombo(0);

    if (session?.showAnswerImmediately) {
      playWrong();
      setMascotMood('encourage');
      setMascotSpeech('Hết giờ rồi! Chuẩn bị sang câu tiếp theo nhé!');
    } else {
      setMascotMood('idle');
      setMascotSpeech('Đã hết giờ câu này! Chuyển sang câu tiếp theo...');
      advanceTimerRef.current = setTimeout(() => {
        advanceToNext();
      }, 900);
    }
  };

  const handleSelectOption = async (optionId: string) => {
    if (selectedOptionId || step !== 'playing' || !session) return;
    if (timerRef.current) clearInterval(timerRef.current);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);

    setSelectedOptionId(optionId);
    playClick();

    const currentQ = session.questions[currentIndex];
    if (!currentQ) return;

    try {
      const result = await quizApi.checkAnswer({
        questionId: currentQ.id,
        selectedOptionId: optionId,
      });

      setCheckedResult(result);

      if (result.isCorrect) {
        const bonus = session.timePerQuestionSeconds > 0 ? Math.round(timeLeft * 10) : 0;
        const earned = 100 + bonus + combo * 20;
        setScore((prev) => prev + earned);
        setCorrectCount((prev) => prev + 1);
        setCombo((prev) => prev + 1);

        if (session.showAnswerImmediately) {
          playCorrect();
          setMascotMood('happy');
          setMascotSpeech(`Chính xác! +${earned} điểm! Cùng xem giải thích nhé!`);
        }
      } else {
        setCombo(0);
        if (session.showAnswerImmediately) {
          playWrong();
          setMascotMood('encourage');
          setMascotSpeech('Chưa đúng rồi! Xem giải thích để nhớ kỹ hơn nhé!');
        }
      }

      if (!session.showAnswerImmediately) {
        // Chế độ Kiểm tra: giữ trung lập, không lộ đúng/sai, tự chuyển câu nhanh
        setMascotMood('idle');
        setMascotSpeech('Đã ghi nhận câu trả lời! Chuyển sang câu tiếp theo...');
        advanceTimerRef.current = setTimeout(() => {
          advanceToNext();
        }, 800);
      }
    } catch (err) {
      console.error('Lỗi kiểm tra đáp án:', err);
      setCheckedResult({ isCorrect: false, correctOptionId: '' });
      setCombo(0);
      if (session.showAnswerImmediately) {
        playWrong();
      } else {
        advanceTimerRef.current = setTimeout(() => {
          advanceToNext();
        }, 800);
      }
    }
  };

  // Nút "Xem đáp án" để GLV giải thích trực tiếp trên lớp
  const handleRevealAnswer = async () => {
    if (!session) return;
    const currentQ = session.questions[currentIndex];
    if (!currentQ) return;

    if (timerRef.current) clearInterval(timerRef.current);
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    playClick();
    if (!selectedOptionId) {
      setSelectedOptionId('REVEALED');
    }

    if (!checkedResult) {
      try {
        const result = await quizApi.checkAnswer({
          questionId: currentQ.id,
          selectedOptionId: currentQ.options[0]?.id || '',
        });
        setCheckedResult(result);
      } catch (err) {
        console.error('Lỗi xem đáp án:', err);
      }
    }

    setMascotMood('explain');
    setMascotSpeech('Hãy cùng xem đáp án đúng và lời giải thích giáo lý nhé!');
  };

  const advanceToNext = async () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (!session) return;

    if (currentIndex + 1 < session.questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setCheckedResult(null);
      setTimeLeft(session.timePerQuestionSeconds);
      setMascotMood('idle');
      setMascotSpeech('Câu tiếp theo! Cố lên!');
    } else {
      try {
        const lb = await quizApi.submitResult(session.roomCode, {
          playerName: playerName.trim() || displayName,
          score,
          correctCount,
          totalQuestions: session.questions.length,
        });
        setLeaderboard(lb);
      } catch (err) {
        console.error('Lỗi nộp kết quả Quiz:', err);
      } finally {
        setStep('result');
        playVictory();
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      }
    }
  };

  const currentQ = session?.questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-8 space-y-6">
      {/* 1. NHẬP MÃ PHÒNG QUIZ */}
      {step === 'join' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg mx-auto bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-amber-300 text-center space-y-5"
        >
          <div className="flex justify-center">
            <LuceMascot mood={mascotMood} speechText={mascotSpeech} size="md" />
          </div>

          <div>
            <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-title font-bold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Quiz Tiết Học Giáo Lý
            </span>
            <h1 className="text-2xl font-extrabold font-title text-blue-950 mt-2">
              Tham Gia Phòng Quiz
            </h1>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-bold">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleJoinSubmit} className="space-y-3 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mã phòng 6 số (do GLV cung cấp):
              </label>
              <input
                type="text"
                required
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                placeholder="VD: 482910"
                className="w-full px-4 py-3 text-center text-xl tracking-widest font-title font-black bg-slate-50 border-2 border-slate-200 rounded-2xl text-blue-950 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 btn-3d-yellow text-sm font-extrabold flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              <span>{isLoading ? 'Đang tìm phòng...' : 'Vào Phòng Quiz'}</span>
            </button>
          </form>
        </motion.div>
      )}

      {/* 2. MÀN HÌNH SẴN SÀNG */}
      {step === 'ready' && session && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg mx-auto bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-sky-300 text-center space-y-5"
        >
          <div className="flex justify-center">
            <LuceMascot mood="happy" speechText={mascotSpeech} size="md" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 bg-sky-100 text-sky-900 rounded-full text-xs font-title font-bold inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Mã phòng: {session.roomCode}
            </span>
            <h1 className="text-2xl font-extrabold font-title text-blue-950">{session.title}</h1>
            <div className="flex items-center justify-center gap-4 text-xs font-bold text-slate-500">
              <span>📝 {session.totalQuestions} câu hỏi</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />{' '}
                {session.timePerQuestionSeconds > 0
                  ? `${session.timePerQuestionSeconds}s / câu`
                  : 'Không tính giờ'}
              </span>
            </div>
            <div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border inline-block ${
                  session.showAnswerImmediately
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {session.showAnswerImmediately
                  ? 'Chế độ Ôn tập: Xem đáp án & giải thích ngay'
                  : 'Chế độ Kiểm tra: Tổng kết điểm ở cuối bài'}
              </span>
            </div>
          </div>

          <div className="text-left">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tên của bạn trên Bảng tổng kết:
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Nhập tên của bạn..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl font-bold text-blue-950"
            />
          </div>

          <button
            type="button"
            onClick={handleStartQuiz}
            className="w-full py-3.5 btn-3d-blue text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg"
          >
            <Play className="w-5 h-5" />
            <span>BẮT ĐẦU LÀM BÀI!</span>
          </button>
        </motion.div>
      )}

      {/* 3. MÀN HÌNH ĐANG CHƠI */}
      {step === 'playing' && session && currentQ && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-4 shadow-md border-2 border-sky-200 flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm font-title font-bold">
            <span className="text-blue-900 bg-sky-50 px-3 py-1 rounded-xl border border-sky-200">
              Câu {currentIndex + 1} / {session.questions.length}
            </span>

            {session.showAnswerImmediately ? (
              <div className="flex items-center gap-4">
                <span className="text-amber-600 flex items-center gap-1">
                  <Trophy className="w-4 h-4" /> Điểm: <strong className="text-amber-800">{score}</strong>
                </span>
                {combo > 1 && (
                  <span className="text-rose-600 flex items-center gap-1 animate-bounce">
                    <Flame className="w-4 h-4 fill-rose-500" /> Combo x{combo}
                  </span>
                )}
              </div>
            ) : (
              <span className="px-3 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold">
                Chế độ Kiểm tra
              </span>
            )}

            <div className="flex items-center gap-2">
              {session.timePerQuestionSeconds > 0 ? (
                <>
                  <span className="text-slate-500 text-xs">Còn:</span>
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-sm border-2 ${
                      timeLeft <= 4
                        ? 'bg-rose-100 text-rose-700 border-rose-400 animate-pulse'
                        : 'bg-amber-100 text-amber-900 border-amber-300'
                    }`}
                  >
                    {timeLeft}s
                  </span>
                </>
              ) : (
                <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
                  ♾️ Không tính giờ
                </span>
              )}
            </div>
          </div>

          {session.timePerQuestionSeconds > 0 && (
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <motion.div
                style={{ width: `${(timeLeft / session.timePerQuestionSeconds) * 100}%` }}
                className={`h-full transition-all duration-300 ${
                  timeLeft <= 4 ? 'bg-rose-500' : timeLeft <= 8 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start pt-2">
            <div className="md:col-span-4 flex justify-center">
              <div className="bg-white/90 p-4 rounded-3xl border-2 border-sky-200 shadow-md text-center w-full">
                <LuceMascot mood={mascotMood} speechText={mascotSpeech} size="md" />
              </div>
            </div>

            <div className="md:col-span-8">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-sky-300 space-y-5"
              >
                {currentQ.bibleCitation && (
                  <span className="px-3 py-1 bg-sky-50 text-sky-800 border border-sky-200 rounded-full text-xs font-title font-bold inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {currentQ.bibleCitation}
                  </span>
                )}

                <h2 className="text-lg md:text-xl font-title font-extrabold text-blue-950 leading-relaxed">
                  {currentQ.content}
                </h2>

                <div className="space-y-3 pt-2">
                  {currentQ.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isSelected = selectedOptionId === opt.id;
                    const isCorrectOpt = checkedResult?.correctOptionId === opt.id;
                    const isWrongSelected = isSelected && checkedResult && !checkedResult.isCorrect;

                    let btnClass =
                      'bg-slate-50 border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-800';
                    if (selectedOptionId) {
                      if (!session.showAnswerImmediately && selectedOptionId !== 'REVEALED') {
                        // Chế độ Kiểm tra: không tô xanh/đỏ lộ đáp án trừ khi bấm Xem đáp án
                        btnClass = isSelected
                          ? 'bg-sky-100 border-sky-500 text-sky-950 font-bold'
                          : 'bg-slate-50/50 border-slate-200 text-slate-400 opacity-60';
                      } else if (isCorrectOpt) {
                        btnClass = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold';
                      } else if (isWrongSelected) {
                        btnClass = 'bg-rose-100 border-rose-500 text-rose-950 font-bold';
                      } else {
                        btnClass = 'bg-slate-50/50 border-slate-200 text-slate-400 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!!selectedOptionId}
                        onClick={() => handleSelectOption(opt.id)}
                        className={`w-full text-left p-4 rounded-2xl transition flex items-center gap-3 text-sm md:text-base font-medium select-none border-2 ${btnClass}`}
                      >
                        <span className="w-7 h-7 rounded-xl bg-white border border-slate-300 font-title font-extrabold text-xs flex items-center justify-center shadow-xs flex-shrink-0">
                          {letter}
                        </span>
                        <span>{opt.optionText}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Thanh điều khiển: Xem đáp án & Câu tiếp theo */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <AnimatePresence>
                    {(session.showAnswerImmediately || selectedOptionId === 'REVEALED') &&
                      checkedResult && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 bg-amber-50/90 border-2 border-amber-200 rounded-2xl space-y-1.5 text-xs"
                        >
                          <p className="font-title font-extrabold text-amber-950 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-amber-600" />
                            Giải thích & Ghi nhớ:
                          </p>
                          {checkedResult.explanation && (
                            <p className="text-slate-700 leading-relaxed font-medium">
                              {checkedResult.explanation}
                            </p>
                          )}
                          {checkedResult.bibleCitation && (
                            <p className="text-sky-800 font-bold">
                              📖 Trích dẫn: {checkedResult.bibleCitation}
                            </p>
                          )}
                          {checkedResult.livingWordTip && (
                            <p className="text-emerald-800 font-semibold">
                              💡 Sống Lời Chúa: {checkedResult.livingWordTip}
                            </p>
                          )}
                        </motion.div>
                      )}
                  </AnimatePresence>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleRevealAnswer}
                      disabled={selectedOptionId === 'REVEALED'}
                      className="py-2 px-4 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition disabled:opacity-50"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Xem đáp án</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        advanceToNext();
                      }}
                      className="py-2.5 px-5 btn-3d-yellow text-xs font-extrabold flex items-center gap-2 ml-auto"
                    >
                      <span>
                        {currentIndex + 1 < session.questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      {/* 4. BẢNG TỔNG KẾT CUỐI TIẾT HỌC */}
      {step === 'result' && session && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-amber-300 space-y-6 max-w-2xl mx-auto"
        >
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <LuceMascot
                mood="happy"
                size="md"
                speechText={`Hoan hô ${playerName}! Bạn đã hoàn thành bài Quiz tiết học!`}
              />
            </div>
            <h2 className="text-2xl font-black font-title text-blue-950">
              TỔNG KẾT QUIZ: {session.title}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center">
              <span className="text-xs font-bold text-amber-800 block mb-1">Điểm Của Bạn</span>
              <span className="font-title text-3xl font-black text-amber-950">{score}</span>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-center">
              <span className="text-xs font-bold text-sky-800 block mb-1">Số Câu Đúng</span>
              <span className="font-title text-3xl font-black text-blue-950">
                {correctCount}/{session.questions.length}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-title font-extrabold text-base text-blue-950 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Bảng Xếp Hạng Tiết Học (Phòng {session.roomCode})
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {leaderboard.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-3 rounded-2xl border text-xs ${
                    idx === 0
                      ? 'bg-amber-100 border-amber-300 font-extrabold'
                      : 'bg-slate-50 border-slate-200 font-bold'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 text-center text-sm">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                    </span>
                    <span className="text-blue-950">{item.playerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-800">{item.score} đ</span>
                    <span className="text-[10px] text-slate-400">
                      ({item.correctCount}/{item.totalQuestions})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleStartQuiz}
              className="flex-1 py-3 btn-3d-blue text-sm font-bold flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Làm lại
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 py-3 btn-3d-yellow text-sm font-bold flex items-center justify-center gap-2"
            >
              Về Bản Đồ
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
