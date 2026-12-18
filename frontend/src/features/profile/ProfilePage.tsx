import { useState, useEffect, FormEvent } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User as UserIcon,
  Heart,
  BookOpen,
  Check,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { TnttBranch, getRoleName } from '@/types';
import { LuceMascot } from '@/components/mascot/LuceMascot';

export function ProfilePage() {
  const { isAuthenticated, user, isAdminOrGLV, updateProfile } = useAuth();
  const { playClick, playCorrect, playWrong } = useSound();

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  const [saintName, setSaintName] = useState(user.saintName || '');
  const [fullName, setFullName] = useState(user.fullName || '');
  const [branch, setBranch] = useState<TnttBranch>(
    user.branch !== null && user.branch !== undefined
      ? Number(user.branch)
      : TnttBranch.ThieuNhi
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setSaintName(user.saintName || '');
    setFullName(user.fullName || '');
    setBranch(
      user.branch !== null && user.branch !== undefined
        ? Number(user.branch)
        : TnttBranch.ThieuNhi
    );
  }, [user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setProfileMsg({ type: 'err', text: 'Họ và tên không được để trống.' });
      return;
    }

    playClick();
    setIsSavingProfile(true);
    setProfileMsg(null);
    try {
      await updateProfile({
        saintName: saintName.trim(),
        fullName: fullName.trim(),
        branch,
      });
      playCorrect();
      setProfileMsg({ type: 'ok', text: 'Đã cập nhật thông tin cá nhân thành công!' });
    } catch (err: unknown) {
      playWrong();
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { message?: string } } };
        setProfileMsg({
          type: 'err',
          text: axErr.response?.data?.message || 'Không thể cập nhật thông tin.',
        });
      } else {
        setProfileMsg({ type: 'err', text: 'Đã xảy ra lỗi khi lưu thông tin.' });
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 md:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            onClick={playClick}
            className="inline-flex items-center gap-1.5 text-xs font-title font-bold text-slate-600 hover:text-blue-900 bg-white px-3.5 py-2 rounded-2xl border border-slate-200 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Về Trang Chủ
          </Link>

          {isAdminOrGLV && (
            <Link
              to="/admin"
              onClick={playClick}
              className="inline-flex items-center gap-1.5 text-xs font-title font-bold text-blue-900 hover:bg-blue-50 bg-white px-3.5 py-2 rounded-2xl border border-blue-200 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Quay lại Quản Trị
            </Link>
          )}
        </div>

        <span className="px-3 py-1 bg-blue-50 text-blue-900 border border-blue-200 rounded-full text-xs font-title font-bold">
          {getRoleName(user.role)}
        </span>
      </div>

      {/* THÔNG TIN CÁ NHÂN */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-slate-200 space-y-5"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
          <LuceMascot mood="happy" size="sm" />
          <div>
            <h1 className="font-title text-xl md:text-2xl font-black text-blue-950">
              Thông Tin Cá Nhân
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Tài khoản: <strong className="text-blue-900">{user.username}</strong> •{' '}
              <span className="text-amber-700 font-bold">{getRoleName(user.role)}</span>
            </p>
          </div>
        </div>

        {profileMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
              profileMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {profileMsg.type === 'ok' && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            <span>{profileMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tên Thánh</label>
            <div className="relative">
              <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
              <input
                type="text"
                placeholder="VD: Phêrô, Maria, Têrêsa..."
                value={saintName}
                onChange={(e) => setSaintName(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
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
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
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
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value={TnttBranch.AuNhi}>Khối Xưng Tội (6-9 tuổi)</option>
                <option value={TnttBranch.ThieuNhi}>Khối Thêm Sức (10-12 tuổi)</option>
                <option value={TnttBranch.NghiaSi}>Khối Sống Đạo (13-15 tuổi)</option>
                <option value={TnttBranch.HiepSi}>Khối Vào Đời (16-18 tuổi)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="w-full py-3 btn-3d-yellow text-sm font-extrabold flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{isSavingProfile ? 'Đang lưu...' : 'Lưu Thông Tin Cá Nhân'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}
