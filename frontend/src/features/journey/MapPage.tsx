import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Lock,
  Sparkles,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Trophy,
  Award,
  X,
  Compass,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { gameApi } from '@/services/api';
import { Journey, StageSummary, TnttBranch, getBranchName } from '@/types';
import { LuceMascot } from '@/components/mascot/LuceMascot';

// Map icon hiển thị cho 7 Dụ ngôn
const stageIconMap: Record<string, string> = {
  seed: '🌱',
  wheat: '🌾',
  sprout: '🌿',
  sparkles: '✨',
  gem: '💎',
  crown: '👑',
  anchor: '⚓',
  scroll: '📜',
};

export function MapPage() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    displayName,
    guestName,
    guestBranch,
    setGuestName,
    setGuestBranch,
    guestCompletedStages,
    guestStageScores,
    resetGuestProgress,
  } = useAuth();

  const { playClick, playVictory } = useSound();

  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modal Kho báu
  const [isTreasureModalOpen, setIsTreasureModalOpen] = useState(false);

  // Fetch danh sách hành trình
  useEffect(() => {
    async function fetchJourneys() {
      setIsLoading(true);
      try {
        const data = await gameApi.getJourneys();
        setJourneys(data);
      } catch (err) {
        console.error('Không thể tải hành trình:', err);
        setLoadError('Không thể kết nối đến máy chủ. Hãy đảm bảo Backend đã chạy.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchJourneys();
  }, [isAuthenticated]);

  const currentJourney = journeys[0]; // Hành trình Năm Thánh 
  const stages: StageSummary[] = currentJourney?.stages || [];

  // Tính số chặng đã hoàn thành (kết hợp cả User và Guest)
  const isStageDone = (stage: StageSummary): boolean => {
    if (isAuthenticated) {
      return stage.isCompleted;
    }
    return guestCompletedStages.includes(stage.id);
  };

  const getStageBestScore = (stage: StageSummary): number => {
    if (isAuthenticated) {
      return stage.bestScore;
    }
    return guestStageScores[stage.id] || 0;
  };

  const completedCount = stages.filter(isStageDone).length;
  const isAllCompleted = stages.length > 0 && completedCount === stages.length;
  const progressPercent = stages.length > 0 ? Math.round((completedCount / stages.length) * 100) : 0;

  // Mở rương kho báu
  const handleOpenTreasure = () => {
    if (!isAllCompleted) return;
    playVictory();
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185', '#A855F7'],
    });
    setIsTreasureModalOpen(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 md:py-8 space-y-8">
      {/* 1. KHU VỰC CHÀO MỪNG CÙNG BÉ LUCE */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/95 rounded-3xl p-6 md:p-8 shadow-xl border-4 border-amber-300 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-100 rounded-full filter blur-3xl opacity-50 -z-10" />

        <div className="flex flex-col md:flex-row items-center gap-6">
          <LuceMascot
            mood={isAllCompleted ? 'happy' : completedCount > 0 ? 'encourage' : 'idle'}
            size="md"
            speechText={`Chào ${displayName}! Hãy cùng tớ khám phá 7 Dụ ngôn Nước Trời nhé!`}
            className="flex-shrink-0"
          />

          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-title font-bold">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
             Những Người Lữ Hành Của Hy Vọng
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-blue-950 font-title leading-tight">
              Hành Trình Khám Phá Lời Chúa
            </h1>

            <p className="text-xs md:text-sm text-slate-600 font-medium max-w-xl">
              Vượt qua từng chặng câu hỏi Kinh Thánh, tích lũy chìa khóa và mở chiếc rương kho báu hồng ân cuối con đường!
            </p>

            {/* Cài đặt người chơi khách (Tên & Ngành TNTT) */}
            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs">
              {!isAuthenticated && (
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                  <span className="font-bold text-slate-600">Tên bạn:</span>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="bg-transparent font-bold text-blue-900 focus:outline-none w-28 md:w-36"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <span className="font-bold text-slate-600">Khối Giáo Lý:</span>
                <select
                  value={guestBranch}
                  onChange={(e) => setGuestBranch(Number(e.target.value))}
                  disabled={isAuthenticated}
                  className="bg-transparent font-bold text-amber-900 focus:outline-none cursor-pointer"
                >
                  <option value={TnttBranch.AuNhi}>Khối Xưng Tội (6-9t)</option>
                  <option value={TnttBranch.ThieuNhi}>Khối Thêm Sức (10-12t)</option>
                  <option value={TnttBranch.NghiaSi}>Khối Sống Đạo (13-15t)</option>
                  <option value={TnttBranch.HiepSi}>Khối Vào Đời (16-18t)</option>
                </select>
              </div>

              {!isAuthenticated && completedCount > 0 && (
                <button
                  onClick={() => {
                    if (confirm('Bạn có chắc muốn đặt lại toàn bộ tiến độ chơi thử của khách?')) {
                      resetGuestProgress();
                      playClick();
                    }
                  }}
                  className="text-slate-400 hover:text-rose-600 flex items-center gap-1 font-bold transition p-1"
                  title="Đặt lại tiến độ"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Thanh tiến trình Hành trình */}
        <div className="mt-6 pt-5 border-t border-amber-100 space-y-2">
          <div className="flex items-center justify-between text-xs md:text-sm font-title font-bold">
            <span className="text-blue-900 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              Tiến độ hành hương: {completedCount}/{stages.length} chặng
            </span>
            <span className="text-amber-800">{progressPercent}% hoàn thành</span>
          </div>

          <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 rounded-full shadow-sm"
            />
          </div>
        </div>
      </motion.div>

      {/* THÔNG BÁO LỖI HOẶC LOADING */}
      {isLoading && (
        <div className="p-12 text-center bg-white/80 rounded-3xl border-2 border-amber-200">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="font-title font-bold text-blue-900 text-sm">Đang tải bản đồ hành trình Lời Chúa...</p>
        </div>
      )}

      {loadError && (
        <div className="p-6 bg-rose-50 border-2 border-rose-300 rounded-3xl text-center text-rose-800 font-bold text-sm">
          ⚠️ {loadError}
        </div>
      )}

      {/* 2. LƯỚI CÁC CHẶNG HÀNH HƯƠNG (7 DỤ NGÔN) */}
      {!isLoading && !loadError && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-title font-extrabold text-blue-950 flex items-center gap-2">
              <span>🗺️</span> 7 Chặng Dụ Ngôn Nước Trời (Mt 13)
            </h2>
            <span className="text-xs font-bold text-slate-500">
              Khối: <span className="text-blue-900">{getBranchName(guestBranch)}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stages.map((stage, idx) => {
              const isDone = isStageDone(stage);
              const bestScore = getStageBestScore(stage);
              const iconEmoji = stageIconMap[stage.iconKey] || '📜';

              return (
                <motion.div
                  key={stage.id}
                  whileHover={{ scale: 1.025, y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  onClick={() => {
                    playClick();
                    navigate(`/stage/${stage.id}`);
                  }}
                  style={{ borderColor: stage.themeColor || '#F59E0B' }}
                  className={`bg-white rounded-3xl p-5 shadow-lg border-t-8 flex flex-col justify-between cursor-pointer transition relative overflow-hidden group select-none ${
                    isDone ? 'ring-2 ring-emerald-400/40 bg-emerald-50/20' : ''
                  }`}
                >
                  {/* Badge số thứ tự & Icon */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-950 font-title font-extrabold flex items-center justify-center text-sm border border-amber-300 shadow-sm">
                        {idx + 1}
                      </span>

                      <div className="flex items-center gap-2">
                        {isDone ? (
                          <span className="flex items-center gap-1 text-[11px] font-title font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã qua ải
                          </span>
                        ) : (
                          <span className="text-[11px] font-title font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <span>Sẵn sàng</span>
                          </span>
                        )}

                        <span className="text-2xl filter drop-shadow">{iconEmoji}</span>
                      </div>
                    </div>

                    {/* Tiêu đề chặng */}
                    <h3 className="font-title font-extrabold text-base md:text-lg text-blue-950 leading-snug group-hover:text-amber-600 transition">
                      {stage.title}
                    </h3>

                    {/* Dẫn chiếu Kinh Thánh */}
                    <p className="text-xs font-semibold text-slate-500 mt-1 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-sky-500" />
                      {stage.bibleRef || 'Tin Mừng Mát-thêu'}
                    </p>
                  </div>

                  {/* Điểm số & Nút hành động */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      {isDone ? (
                        <span className="font-title font-bold text-emerald-800">
                          Điểm cao nhất: <span className="text-emerald-600 font-extrabold">{bestScore}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">3+ câu hỏi thử thách</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 font-title font-bold text-amber-600 group-hover:translate-x-1 transition">
                      <span>Vào chơi</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. KHO BÁU CUỐI HÀNH TRÌNH (TREASURE CHEST) */}
      {!isLoading && !loadError && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-3xl p-6 md:p-8 text-center relative overflow-hidden transition-all duration-500 ${
            isAllCompleted
              ? 'bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 border-4 border-amber-400 shadow-2xl ring-4 ring-yellow-400/40 cursor-pointer'
              : 'bg-slate-100/90 border-2 border-dashed border-slate-300 text-slate-500'
          }`}
          onClick={isAllCompleted ? handleOpenTreasure : undefined}
        >
          {isAllCompleted && (
            <div className="absolute inset-0 bg-yellow-300/20 animate-pulse pointer-events-none" />
          )}

          <div className="max-w-md mx-auto space-y-3 relative z-10">
            <div className="text-5xl md:text-6xl animate-bounce-gentle select-none">
              {isAllCompleted ? '🎁' : '🔒'}
            </div>

            <h3 className="font-title text-xl md:text-2xl font-extrabold text-blue-950">
              {isAllCompleted ? 'RƯƠNG KHO BÁU ĐÃ MỞ KHÓA!' : 'Kho Báu Lời Chúa Cuối Con Đường'}
            </h3>

            <p className="text-xs md:text-sm font-medium text-slate-700">
              {isAllCompleted
                ? 'Bạn đã xuất sắc hoàn thành đủ cả 7 chặng hành hương! Nhấn vào đây để mở rương nhận phần thưởng đặc biệt từ bé Luce!'
                : `Bạn đã có ${completedCount}/7 chìa khóa. Hãy hoàn thành đủ 7 chặng Dụ ngôn Nước Trời để mở khóa rương kho báu nhé!`}
            </p>

            {isAllCompleted ? (
              <button
                type="button"
                className="mt-2 py-3 px-8 btn-3d-yellow text-sm font-extrabold flex items-center justify-center gap-2 mx-auto shadow-xl"
              >
                <Sparkles className="w-5 h-5 animate-spin" />
                MỞ RƯƠNG PHẦN THƯỞNG
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-200/80 rounded-full text-xs font-bold text-slate-600">
                <Lock className="w-3.5 h-3.5" />
                Còn thiếu {stages.length - completedCount} chặng nữa
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* 4. MODAL PHẦN THƯỞNG KHO BÁU TỪ BÉ LUCE */}
      <AnimatePresence>
        {isTreasureModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 30 }}
              className="relative w-full max-w-lg bg-gradient-to-b from-amber-50 to-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-amber-400 text-center space-y-4"
            >
              <button
                onClick={() => {
                  playClick();
                  setIsTreasureModalOpen(false);
                }}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-white rounded-full shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex justify-center">
                <LuceMascot mood="happy" size="md" speechText="Chúc mừng người lữ hành của Hy Vọng!" />
              </div>

              <div className="space-y-2">
                <span className="text-3xl">🏆</span>
                <h3 className="font-title text-2xl font-black text-blue-950">
                  KHO BÁU NƯỚC TRỜI ĐÃ THUỘC VỀ BẠN!
                </h3>
                <p className="text-xs md:text-sm font-bold text-amber-900">
                  Chứng chỉ danh dự: Lữ Hành Hy Vọng 
                </p>
              </div>

              {/* Lời Kinh Thánh kim chỉ nam */}
              <div className="p-4 bg-amber-100/70 border border-amber-300 rounded-2xl text-xs md:text-sm font-medium text-slate-800 space-y-1.5 italic text-left">
                <p className="font-bold text-amber-950 text-center not-italic">
                  📖 Lời Chúa Ghi Sâu Tâm Hồn
                </p>
                <p>
                  "Nước Trời giống như chuyện kho báu chôn giấu trong ruộng, người kia tìm được thì vui mừng bán tất cả những gì mình có mà mua thửa ruộng ấy."
                </p>
                <p className="text-right text-[11px] font-bold text-amber-900 not-italic">
                  (Mt 13, 44)
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 py-2 text-xs font-bold text-slate-600">
                <span className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                  <Award className="w-4 h-4 text-amber-500" /> 7/7 Chặng Hoàn Hảo
                </span>
                <span className="flex items-center gap-1 bg-pink-50 px-3 py-1.5 rounded-xl border border-pink-200 text-pink-700">
                  💎 +500 Ngọc Hy Vọng
                </span>
              </div>

              <button
                onClick={() => {
                  playClick();
                  setIsTreasureModalOpen(false);
                }}
                className="w-full py-3 btn-3d-yellow text-sm font-bold"
              >
                Tạ Ơn Chúa & Tiếp Tục Học Hỏi
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
