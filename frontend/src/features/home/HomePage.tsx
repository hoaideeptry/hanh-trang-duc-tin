import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Map,
  Swords,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  Heart,
  Users,
  Compass,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { LuceMascot, LuceMood } from '@/components/mascot/LuceMascot';
import { AuthModal } from '@/components/common/AuthModal';

export function HomePage() {
  const { isAuthenticated, displayName, isAdminOrGLV } = useAuth();
  const { playClick } = useSound();
  const [heroMood, setHeroMood] = useState<LuceMood>('happy');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const moodMessages: Record<LuceMood, string> = {
    idle: 'Chào mừng bạn đến với Hành Trang Đức Tin! Hãy chọn một hành trình để bắt đầu nhé!',
    happy: isAuthenticated
      ? `Chào ${displayName}! Cùng bé Luce khám phá Lời Chúa thật vui hôm nay nhé!`
      : 'Xin chào! Tớ là Luce – người bạn đồng hành Năm Thánh 2025. Cùng học Kinh Thánh nhé!',
    encourage: 'Đừng ngại sai nhé! Mỗi câu hỏi là một dịp để hiểu và yêu Chúa hơn mỗi ngày!',
    explain: 'Học Giáo lý theo giáo trình Giáo phận Xuân Lộc thật dễ nhớ qua từng chặng chơi!',
  };

  const portals = [
    {
      title: 'Hành Trình Lời Chúa',
      description:
        'Khám phá các chặng dụ ngôn Nước Trời, tích lũy ngọc hồng ân và mở khóa rương kho báu cuối đường.',
      to: '/journey',
      icon: Map,
      badge: 'Thiếu nhi yêu thích',
      borderClass: 'border-amber-300 hover:border-amber-400',
      iconBg: 'bg-amber-100 text-amber-700',
      btnClass: 'btn-3d-yellow',
      cta: 'Vào Bản Đồ Hành Trình',
    },
    {
      title: 'Đấu Trường Thử Tài',
      description:
        'Thi đấu trắc nghiệm tính giờ 15 giây, bứt phá chuỗi Combo và ghi danh lên Bảng Xếp Hạng theo Khối.',
      to: '/arena',
      icon: Swords,
      badge: 'Đua Top & Combo',
      borderClass: 'border-sky-300 hover:border-sky-400',
      iconBg: 'bg-sky-100 text-sky-700',
      btnClass: 'btn-3d-blue',
      cta: 'Thử Tài Đấu Trường',
    },
    {
      title: 'Quiz Tiết Học',
      description:
        'Nhập mã phòng 6 số từ Giáo lý viên để tham gia ôn tập vui hoặc làm bài kiểm tra theo Khối / Bài học.',
      to: '/quiz',
      icon: Sparkles,
      badge: 'Ôn tập & Kiểm tra',
      borderClass: 'border-emerald-300 hover:border-emerald-400',
      iconBg: 'bg-emerald-100 text-emerald-700',
      btnClass: 'btn-3d-white',
      cta: 'Tham Gia Quiz Tiết Học',
    },
    {
      title: 'Quản Trị Giáo Lý',
      description:
        'Quản lý bộ câu hỏi, Import/Export Excel, bật/tắt câu hỏi và tạo phòng Quiz cho tiết học giáo lý.',
      to: '/admin',
      icon: ShieldCheck,
      badge: 'Dành cho Admin & GLV',
      borderClass: isAdminOrGLV
        ? 'border-blue-400 hover:border-blue-500 ring-2 ring-blue-100'
        : 'border-slate-200 hover:border-blue-300',
      iconBg: 'bg-blue-100 text-blue-800',
      btnClass: isAdminOrGLV ? 'btn-3d-blue' : 'btn-3d-white',
      cta: isAdminOrGLV ? 'Mở Trang Quản Trị' : 'Đăng Nhập Quyền GLV / Admin',
      requiresAdminOrGlv: true,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 space-y-10">
      {/* 1. HERO SECTION CHÀO MỪNG */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/95 rounded-3xl p-6 md:p-10 shadow-xl border-4 border-amber-300 relative overflow-hidden"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Cột trái: Giới thiệu & CTA */}
          <div className="md:col-span-7 space-y-5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-title font-bold">
              <Compass className="w-4 h-4 text-amber-600" />
              <span>Những Người Lữ Hành Của Hy Vọng • Giáo phận Xuân Lộc</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-title font-black text-blue-950 leading-tight">
              Hành Trang Đức Tin
              <span className="block text-xl md:text-2xl font-extrabold text-amber-700 mt-1">
                Học Lời Chúa & Giáo Lý cùng bé Luce
              </span>
            </h1>

            <p className="text-sm md:text-base text-slate-600 font-medium leading-relaxed max-w-2xl">
              Không gian học tập sinh động dành cho <strong>Thiếu nhi</strong>,{' '}
              <strong>Giáo lý viên (GLV)</strong> và <strong>Phụ huynh / Ban Quản trị giáo xứ</strong>.
              Cùng bé Luce khám phá Tin Mừng, ôn luyện giáo lý qua trò chơi tương tác và đồng hành lớn lên trong đức tin mỗi ngày.
            </p>

            {/* Nút CTA nổi bật */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
              <Link
                to="/journey"
                onClick={playClick}
                className="px-6 py-3.5 btn-3d-yellow text-sm font-extrabold flex items-center gap-2 shadow-md"
              >
                <Map className="w-5 h-5" />
                <span>Bắt Đầu Hành Trình</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/arena"
                onClick={playClick}
                className="px-6 py-3.5 btn-3d-blue text-sm font-extrabold flex items-center gap-2 shadow-md"
              >
                <Swords className="w-5 h-5" />
                <span>Vào Đấu Trường</span>
              </Link>

              <Link
                to="/quiz"
                onClick={playClick}
                className="px-5 py-3.5 btn-3d-white text-sm font-extrabold flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Nhập Mã Quiz</span>
              </Link>
            </div>
          </div>

          {/* Cột phải: Linh vật bé Luce & chọn biểu cảm thử */}
          <div className="md:col-span-5 flex flex-col items-center space-y-3">
            <LuceMascot
              mood={heroMood}
              speechText={moodMessages[heroMood]}
              size="lg"
            />
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {(
                [
                  { id: 'idle', label: 'Chào đón' },
                  { id: 'happy', label: 'Vui vẻ' },
                  { id: 'encourage', label: 'Cổ vũ' },
                  { id: 'explain', label: 'Giảng giải' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setHeroMood(item.id);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-title font-bold border transition ${
                    heroMood === item.id
                      ? 'bg-amber-400 text-blue-950 border-amber-500 shadow-xs'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 2. CỔNG ĐIỀU HƯỚNG 4 PHÂN HỆ CHÍNH */}
      <section className="space-y-5">
        <div className="text-center space-y-1">
          <h2 className="text-2xl md:text-3xl font-title font-black text-blue-950">
            Khám Phá Các Hoạt Động Nổi Bật
          </h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium">
            Chọn phân hệ phù hợp với nhu cầu học tập, thi đua hoặc giảng dạy của bạn
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {portals.map((portal, idx) => {
            const Icon = portal.icon;
            const isLockedAdminCard = portal.requiresAdminOrGlv && !isAdminOrGLV;

            return (
              <motion.div
                key={portal.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`bg-white rounded-3xl p-6 shadow-lg border-2 ${portal.borderClass} flex flex-col justify-between gap-5 transition`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl ${portal.iconBg} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[11px] font-title font-bold inline-flex items-center gap-1">
                      {isLockedAdminCard && <Lock className="w-3 h-3 text-slate-500" />}
                      {portal.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-title font-extrabold text-blue-950">
                      {portal.title}
                    </h3>
                    <p className="text-xs md:text-sm text-slate-600 font-medium mt-1 leading-relaxed">
                      {portal.description}
                    </p>
                  </div>
                </div>

                {isLockedAdminCard ? (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setIsAuthModalOpen(true);
                    }}
                    className={`w-full py-3 ${portal.btnClass} text-xs md:text-sm font-extrabold flex items-center justify-center gap-2`}
                  >
                    <span>{portal.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <Link
                    to={portal.to}
                    onClick={playClick}
                    className={`w-full py-3 ${portal.btnClass} text-xs md:text-sm font-extrabold flex items-center justify-center gap-2`}
                  >
                    <span>{portal.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. Ý NGHĨA ĐỒNG HÀNH CÙNG THIẾU NHI */}
      <section className="bg-white/85 rounded-3xl p-6 md:p-8 border-2 border-amber-200 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto md:mx-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-title font-extrabold text-base text-blue-950">
              Chuẩn Giáo Trình Xuân Lộc
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Nội dung bám sát 5 Khối Giáo Lý (Khai Tâm, Xưng Tội, Thêm Sức, Sống Đạo, Vào Đời) và các dụ ngôn Tin Mừng.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto md:mx-0">
              <Heart className="w-5 h-5" />
            </div>
            <h4 className="font-title font-extrabold text-base text-blue-950">
              Học Mà Chơi, Chơi Mà Sống Đạo
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Mỗi câu trả lời đều kèm lời giải thích nhẹ nhàng, trích dẫn Kinh Thánh và gợi ý thực hành bác ái mỗi ngày.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mx-auto md:mx-0">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="font-title font-extrabold text-base text-blue-950">
              Gắn Kết Giáo Xứ & Gia Đình
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Giáo lý viên dễ dàng tổ chức Quiz ngay trong tiết học; phụ huynh có thể đồng hành ôn bài cùng con tại nhà.
            </p>
          </div>
        </div>
      </section>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}
