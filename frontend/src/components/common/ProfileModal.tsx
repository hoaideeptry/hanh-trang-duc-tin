import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, User as UserIcon, BookOpen, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { TnttBranch } from '@/types';
import { LuceMascot } from '@/components/mascot/LuceMascot';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, updateProfile } = useAuth();
  const { playClick, playCorrect, playWrong } = useSound();

  const [saintName, setSaintName] = useState('');
  const [fullName, setFullName] = useState('');
  const [branch, setBranch] = useState<TnttBranch>(TnttBranch.ThieuNhi);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setSaintName(user.saintName || '');
      setFullName(user.fullName || '');
      setBranch(
        user.branch !== null && user.branch !== undefined
          ? Number(user.branch)
          : TnttBranch.ThieuNhi
      );
      setError(null);
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Họ và tên không được để trống.');
      return;
    }

    setError(null);
    setIsSaving(true);
    playClick();

    try {
      await updateProfile({
        saintName: saintName.trim(),
        fullName: fullName.trim(),
        branch,
      });
      playCorrect();
      onClose();
    } catch (err: unknown) {
      playWrong();
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { message?: string } } };
        setError(axErr.response?.data?.message || 'Không thể cập nhật thông tin.');
      } else {
        setError('Đã xảy ra lỗi khi lưu thông tin.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border-4 border-amber-300"
        >
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center mb-5">
            <LuceMascot mood="happy" size="sm" />
            <h3 className="text-xl font-title font-extrabold text-blue-950 mt-1">
              Chỉnh Sửa Thông Tin Cá Nhân
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Tài khoản: <strong className="text-blue-900">{user.username}</strong>
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên Thánh
              </label>
              <div className="relative">
                <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
                <input
                  type="text"
                  placeholder="VD: Phêrô, Maria, Têrêsa..."
                  value={saintName}
                  onChange={(e) => setSaintName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Nhập họ và tên của bạn..."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Khối Giáo Lý mặc định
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

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onClose();
                }}
                className="flex-1 py-2.5 btn-3d-white text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 py-2.5 btn-3d-yellow text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
