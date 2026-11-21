import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, User as UserIcon, Heart, Sparkles, BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { TnttBranch } from '@/types';
import { LuceMascot } from '@/components/mascot/LuceMascot';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

export function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(defaultTab);
  const { login, register } = useAuth();
  const { playClick, playCorrect, playWrong } = useSound();

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [saintName, setSaintName] = useState('');
  const [branch, setBranch] = useState<TnttBranch>(TnttBranch.ThieuNhi);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    playClick();

    try {
      if (activeTab === 'login') {
        await login({ username, password });
      } else {
        await register({
          username,
          password,
          fullName,
          saintName: saintName.trim() || undefined,
          branch,
        });
      }
      playCorrect();
      onClose();
    } catch (err: unknown) {
      playWrong();
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { message?: string } } };
        setError(axErr.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi không xác định.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border-4 border-amber-300 overflow-hidden"
        >
          {/* Nút đóng */}
          <button
            onClick={() => {
              playClick();
              onClose();
            }}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Phần đầu Modal với bé Luce */}
          <div className="flex flex-col items-center mb-6">
            <LuceMascot mood={activeTab === 'login' ? 'idle' : 'happy'} size="sm" />
            <h3 className="text-2xl font-title font-extrabold text-blue-900 mt-1">
              {activeTab === 'login' ? 'Đăng Nhập Tài Khoản' : 'Đăng Ký Thành Viên'}
            </h3>
            <p className="text-xs text-amber-800 font-medium">
              Lưu giữ ngọc thưởng và hành trình Lời Chúa của bạn
            </p>

            {/* Tab chuyển đổi */}
            <div className="flex bg-amber-100 p-1 rounded-2xl mt-4 w-full max-w-xs">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setActiveTab('login');
                  setError(null);
                }}
                className={`flex-1 py-1.5 text-sm font-title font-bold rounded-xl transition ${
                  activeTab === 'login'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-amber-800 hover:text-blue-900'
                }`}
              >
                Đăng Nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setActiveTab('register');
                  setError(null);
                }}
                className={`flex-1 py-1.5 text-sm font-title font-bold rounded-xl transition ${
                  activeTab === 'register'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-amber-800 hover:text-blue-900'
                }`}
              >
                Đăng Ký
              </button>
            </div>
          </div>

          {/* Thông báo lỗi nếu có */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium"
            >
              ⚠️ {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {activeTab === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên Thánh (Bổn mạng)
                  </label>
                  <div className="relative">
                    <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
                    <input
                      type="text"
                      placeholder="VD: Maria, Giuse, Têrêsa..."
                      value={saintName}
                      onChange={(e) => setSaintName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Họ và Tên <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-500" />
                    <input
                      type="text"
                      required
                      placeholder="VD: Nguyễn Văn An"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Khối Giáo Lý
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                    <select
                      value={branch}
                      onChange={(e) => setBranch(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                      <option value={TnttBranch.AuNhi}>Khối Xưng Tội (6-9 tuổi)</option>
                      <option value={TnttBranch.ThieuNhi}>Khối Thêm Sức (10-12 tuổi)</option>
                      <option value={TnttBranch.NghiaSi}>Khối Sống Đạo (13-15 tuổi)</option>
                      <option value={TnttBranch.HiepSi}>Khối Vào Đời (16-18 tuổi)</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên đăng nhập <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Nhập tên đăng nhập..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mật khẩu <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 btn-3d-yellow text-sm font-bold flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {isLoading
                ? 'Đang xử lý...'
                : activeTab === 'login'
                ? 'Đăng Nhập Ngay'
                : 'Tạo Tài Khoản'}
            </button>
          </form>

          {/* Gợi ý chơi chế độ Khách */}
          <div className="mt-4 pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => {
                playClick();
                onClose();
              }}
              className="text-xs font-semibold text-slate-500 hover:text-amber-800 transition"
            >
              Hoặc tiếp tục chơi ở <span className="text-amber-600 underline">Chế độ Khách</span> (không cần đăng nhập)
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
