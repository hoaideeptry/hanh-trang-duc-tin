import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Swords,
  Trophy,
  Flame,
  ArrowRight,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { arenaApi } from '@/services/api';
import {
  ArenaQuestion,
  ArenaRecord,
  TnttBranch,
  getBranchShortName,
} from '@/types';
import { LuceMascot, LuceMood } from '@/components/mascot/LuceMascot';

const TIME_PER_QUESTION = 15; // 15 giây mỗi câu

export function ArenaPage() {
  const { displayName, currentBranch } = useAuth();
  const { playClick, playCorrect, playWrong, playVictory } = useSound();

  // Màn hình: 'start' | 'playing' | 'result'
  const [gameState, setGameState] = useState<'start' | 'playing' | 'result'>('start');

  // Cấu hình trước khi đấu
  const [playerName, setPlayerName] = useState(displayName);
  const [selectedBranch, setSelectedBranch] = useState<TnttBranch>(currentBranch);

  // Dữ liệu Leaderboard
  const [leaderboard, setLeaderboard] = useState<ArenaRecord[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);

  // Dữ liệu trận đấu
  const [questions, setQuestions] = useState<ArenaQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Trạng thái câu hiện tại
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [checkedResult, setCheckedResult] = useState<{
    isCorrect: boolean;
    correctOptionId: string;
    explanation?: string;
  } | null>(null);

  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Mascot trạng thái
  const [mascotMood, setMascotMood] = useState<LuceMood>('idle');
  const [mascotSpeech, setMascotSpeech] = useState<string>(
    'Đấu trường tính giờ sẵn sàng! Chúc bạn đạt điểm thật cao!'
  );

  // Tải Bảng xếp hạng
  const loadLeaderboard = async (branch?: TnttBranch) => {
    setIsLoadingLeaderboard(true);
    try {
      const data = await arenaApi.getLeaderboard(branch, 10);
      setLeaderboard(data);
    } catch (err) {
      console.error('Lỗi tải BXH:', err);
    } finally {
      setIsLoadingLeaderboard(false);
    }
  };

  useEffect(() => {
    loadLeaderboard(selectedBranch);
  }, [selectedBranch]);

  // Dọn dẹp timer khi component unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  // Đếm ngược thời gian trong trận đấu
  useEffect(() => {
    if (gameState !== 'playing' || selectedOptionId) return;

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
  }, [gameState, currentIndex, selectedOptionId]);

  // Hết giờ
  const handleTimeOut = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    playWrong();
    setSelectedOptionId('TIMEOUT');
    setCheckedResult(null);
    setCombo(0);
    setMascotMood('encourage');
    setMascotSpeech('Hết giờ mất rồi! Hãy chuẩn bị cho câu tiếp theo nhé!');

    // Tự động chuyển câu sau 1.5 giây
    advanceTimerRef.current = setTimeout(() => {
      advanceToNext();
    }, 1500);
  };

  // Bắt đầu trận đấu
  const handleStartGame = async () => {
    playClick();
    setIsSubmitting(true);
    try {
      const qs = await arenaApi.getQuestions(selectedBranch, 10);
      if (qs.length === 0) {
        alert('Chưa có câu hỏi nào trong Đấu trường. Vui lòng quay lại sau.');
        setIsSubmitting(false);
        return;
      }
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      setQuestions(qs);
      setCurrentIndex(0);
      setScore(0);
      setCorrectCount(0);
      setCombo(0);
      setSelectedOptionId(null);
      setCheckedResult(null);
      setTimeLeft(TIME_PER_QUESTION);
      setGameState('playing');
      setMascotMood('idle');
      setMascotSpeech('Câu số 1 bắt đầu! Đồng hồ đang đếm ngược!');
    } catch (err) {
      console.error('Lỗi khởi động đấu trường:', err);
      alert('Không thể kết nối đến máy chủ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Người chơi chọn một đáp án
  const handleSelectOption = async (optionId: string) => {
    if (selectedOptionId || gameState !== 'playing') return;

    if (timerRef.current) clearInterval(timerRef.current);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);

    setSelectedOptionId(optionId);
    playClick();

    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    try {
      const result = await arenaApi.checkAnswer({
        questionId: currentQ.id,
        selectedOptionId: optionId,
      });

      setCheckedResult(result);

      if (result.isCorrect) {
        // Điểm cơ bản 100 + điểm cộng thời gian nhanh (timeLeft * 10) + combo
        const bonus = Math.round(timeLeft * 10);
        const earned = 100 + bonus + combo * 20;

        setScore((prev) => prev + earned);
        setCorrectCount((prev) => prev + 1);
        setCombo((prev) => prev + 1);

        playCorrect();
        setMascotMood('happy');
        setMascotSpeech(`Tuyệt cú mèo! Chính xác! +${earned} điểm (thưởng tốc độ ${timeLeft}s)!`);
      } else {
        setCombo(0);
        playWrong();
        setMascotMood('encourage');
        setMascotSpeech('Chưa đúng rồi! Đừng buồn nhé, hãy cố gắng ở câu tiếp theo!');
      }
    } catch (err) {
      console.error('Lỗi kiểm tra đáp án:', err);
      setCheckedResult({ isCorrect: false, correctOptionId: '' });
      setCombo(0);
      playWrong();
      setMascotMood('encourage');
      setMascotSpeech('Chưa đúng rồi! Hãy tiếp tục cố gắng nhé!');
    }

    // Tự động chuyển câu sau 1.5 giây
    advanceTimerRef.current = setTimeout(() => {
      advanceToNext();
    }, 1500);
  };

  // Sang câu tiếp theo (tự động hoặc bấm nút)
  const advanceToNext = async () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setCheckedResult(null);
      setTimeLeft(TIME_PER_QUESTION);
      setMascotMood('idle');
      setMascotSpeech('Câu tiếp theo! Cố lên bạn ơi!');
    } else {
      // Hết 10 câu -> Nộp điểm
      setIsSubmitting(true);
      try {
        await arenaApi.submitScore({
          playerName: playerName.trim() || displayName,
          branch: Number(selectedBranch),
          score,
          correctCount,
          totalQuestions: questions.length,
        });
        await loadLeaderboard(selectedBranch);
      } catch (err) {
        console.error('Lỗi nộp điểm đấu trường:', err);
      } finally {
        setIsSubmitting(false);
        setGameState('result');
        playVictory();
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
    }
  };

  const handleNext = () => {
    playClick();
    advanceToNext();
  };

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-8 space-y-6">
      {/* 1. MÀN HÌNH BẮT ĐẦU (START SCREEN) */}
      {gameState === 'start' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Giới thiệu & Bắt đầu */}
          <div className="md:col-span-6 space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-sky-300 space-y-5 text-center md:text-left"
            >
              <div className="flex justify-center md:justify-start">
                <LuceMascot mood="happy" size="md" speechText={mascotSpeech} />
              </div>

              <div>
                <span className="px-3 py-1 bg-sky-100 text-sky-900 border border-sky-300 rounded-full text-xs font-title font-bold inline-flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-sky-600" />
                  Đấu Trường Nhanh Trí
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold text-blue-950 font-title mt-2">
                  Đấu Trường Lời Chúa
                </h1>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Trả lời 10 câu hỏi ngẫu nhiên trong 15 giây. Trả lời càng nhanh, điểm thưởng càng cao!
                </p>
              </div>

              {/* Nhập tên & chọn khối giáo lý */}
              <div className="space-y-3 pt-2 text-left">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên hiển thị trên Bảng xếp hạng:
                  </label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-bold text-blue-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Khối Giáo Lý:
                  </label>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-bold text-amber-900 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  >
                    <option value={TnttBranch.AuNhi}>Khối Xưng Tội (6-9 tuổi)</option>
                    <option value={TnttBranch.ThieuNhi}>Khối Thêm Sức (10-12 tuổi)</option>
                    <option value={TnttBranch.NghiaSi}>Khối Sống Đạo (13-15 tuổi)</option>
                    <option value={TnttBranch.HiepSi}>Khối Vào Đời (16-18 tuổi)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleStartGame}
                className="w-full py-3.5 btn-3d-blue text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg"
              >
                <Swords className="w-5 h-5" />
                {isSubmitting ? 'Đang chuẩn bị đề...' : 'BẮT ĐẦU TRANH TÀI NGAY!'}
              </button>
            </motion.div>
          </div>

          {/* Cột phải: Bảng xếp hạng Top 10 */}
          <div className="md:col-span-6">
            <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-amber-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-title font-extrabold text-lg text-blue-950 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  Bảng Xếp Hạng Top 10
                </h3>
                <span className="text-xs font-bold text-slate-500">
                  {getBranchShortName(selectedBranch)}
                </span>
              </div>

              {isLoadingLeaderboard ? (
                <div className="p-8 text-center text-xs text-slate-500">Đang tải bảng vàng...</div>
              ) : leaderboard.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  Chưa có ai thi đấu khối này. Hãy là người đầu tiên ghi danh!
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((record, idx) => {
                    let rankBadge = `${idx + 1}`;
                    let rankBg = 'bg-slate-50 text-slate-700';

                    if (idx === 0) {
                      rankBadge = '🥇';
                      rankBg = 'bg-amber-100 text-amber-950 border-amber-300 font-extrabold';
                    } else if (idx === 1) {
                      rankBadge = '🥈';
                      rankBg = 'bg-slate-100 text-slate-800 border-slate-300 font-bold';
                    } else if (idx === 2) {
                      rankBadge = '🥉';
                      rankBg = 'bg-amber-50 text-amber-900 border-amber-200 font-bold';
                    }

                    return (
                      <div
                        key={record.id}
                        className={`flex items-center justify-between p-2.5 rounded-2xl border text-xs transition ${rankBg} ${
                          record.isCurrentUser ? 'ring-2 ring-sky-400' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 text-center text-sm font-title">{rankBadge}</span>
                          <span className="font-title font-bold text-blue-950">{record.playerName}</span>
                        </div>
                        <div className="flex items-center gap-2 font-title font-extrabold">
                          <span className="text-amber-800">{record.score} đ</span>
                          <span className="text-[10px] text-slate-400">({record.correctCount}/10)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. MÀN HÌNH ĐANG THI ĐẤU (PLAYING SCREEN) */}
      {gameState === 'playing' && currentQ && (
        <div className="space-y-4">
          {/* Thanh chỉ số: Câu, Điểm, Combo, Thời gian */}
          <div className="bg-white rounded-3xl p-4 shadow-md border-2 border-sky-200 flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm font-title font-bold">
            <span className="text-blue-900 bg-sky-50 px-3 py-1 rounded-xl border border-sky-200">
              Câu {currentIndex + 1} / {questions.length}
            </span>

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

            {/* Đồng hồ đếm ngược */}
            <div className="flex items-center gap-2">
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
            </div>
          </div>

          {/* Thanh tụt thời gian */}
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              style={{ width: `${(timeLeft / TIME_PER_QUESTION) * 100}%` }}
              className={`h-full transition-all duration-300 ${
                timeLeft <= 4 ? 'bg-rose-500' : timeLeft <= 8 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
          </div>

          {/* Khung nội dung câu hỏi */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start pt-2">
            <div className="md:col-span-4 flex justify-center">
              <div className="bg-white/90 p-4 rounded-3xl border-2 border-sky-200 shadow-md text-center w-full">
                <LuceMascot mood={mascotMood} speechText={mascotSpeech} size="md" />
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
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

                {/* Các đáp án */}
                <div className="space-y-3 pt-2">
                  {currentQ.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isSelected = selectedOptionId === opt.id;
                    const isCorrectOpt = checkedResult?.correctOptionId === opt.id;
                    const isWrongSelected = isSelected && checkedResult && !checkedResult.isCorrect;

                    let btnClass =
                      'bg-slate-50 border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-800';

                    if (selectedOptionId) {
                      if (isCorrectOpt) {
                        btnClass =
                          'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold shadow-sm';
                      } else if (isWrongSelected) {
                        btnClass =
                          'bg-rose-100 border-rose-500 text-rose-950 font-bold shadow-sm';
                      } else {
                        btnClass =
                          'bg-slate-50/50 border-slate-200 text-slate-400 opacity-60';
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

                {/* Nút sang câu sau khi đã chọn hoặc hết giờ */}
                <AnimatePresence>
                  {selectedOptionId && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="pt-3 border-t border-slate-100 flex items-center justify-between"
                    >
                      <span className="text-xs text-slate-400 font-medium">
                        Tự động chuyển câu sau 1.5s...
                      </span>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="py-2.5 px-5 btn-3d-yellow text-xs font-extrabold flex items-center gap-2"
                      >
                        <span>
                          {currentIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MÀN HÌNH KẾT QUẢ (RESULT SCREEN) */}
      {gameState === 'result' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-amber-300 text-center space-y-6 max-w-xl mx-auto"
        >
          <div className="flex justify-center">
            <LuceMascot mood="happy" size="md" speechText={`Chúc mừng ${playerName}! Bạn đã hoàn thành Đấu trường!`} />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-black font-title text-blue-950">
              KẾT THÚC VÒNG ĐẤU TRƯỜNG!
            </h2>
            <p className="text-xs text-slate-500">Điểm số của bạn đã được ghi vào Bảng xếp hạng</p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <span className="text-xs font-bold text-amber-800 block mb-1">Tổng Điểm</span>
              <span className="font-title text-3xl font-black text-amber-950">{score}</span>
            </div>

            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
              <span className="text-xs font-bold text-sky-800 block mb-1">Số Câu Đúng</span>
              <span className="font-title text-3xl font-black text-blue-950">
                {correctCount}/{questions.length}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleStartGame}
              className="flex-1 py-3.5 btn-3d-blue text-sm font-bold flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Đấu lại trận mới
            </button>

            <button
              type="button"
              onClick={() => setGameState('start')}
              className="flex-1 py-3.5 btn-3d-yellow text-sm font-bold flex items-center justify-center gap-2"
            >
              <Trophy className="w-4 h-4" /> Xem Bảng Xếp Hạng
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
