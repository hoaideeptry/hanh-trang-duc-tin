import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Map, Swords, Sparkles, ShieldCheck, Volume2, VolumeX, LogIn, LogOut, Gem, User as UserIcon, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSound } from '@/contexts/SoundContext';
import { useTheme } from '@/contexts/ThemeContext';
import { AuthModal } from './AuthModal';
import { getRoleName } from '@/types';

export function Header() {
  const { isAuthenticated, user, displayName, logout, guestGems, isAdminOrGLV } = useAuth();
  const { isMuted, toggleMute, playClick } = useSound();
  const { isDark, toggleTheme } = useTheme();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Tổng số ngọc
  const totalGems = guestGems;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-amber-200 shadow-sm transition-all">
        <div className="max-w-6xl mx-auto px-4 h-18 flex items-center justify-between gap-2">
          {/* Logo & Tên Dự Án */}
          <Link
            to="/"
            onClick={playClick}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 border-2 border-amber-600 flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition transform">
              ⭐
            </div>
            <div>
              <span className="font-title text-xl md:text-2xl font-extrabold text-blue-900 leading-tight block">
                Hành Trang Đức Tin
              </span>
              <span className="text-[10px] md:text-xs font-bold text-amber-700 tracking-wider uppercase block">
                Bé Luce
              </span>
            </div>
          </Link>

          {/* Menu Điều hướng chính */}
          <nav className="hidden md:flex items-center gap-2">
            <NavLink
              to="/journey"
              onClick={playClick}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl font-title font-bold text-sm flex items-center gap-2 transition ${
                  isActive
                    ? 'bg-amber-100 text-blue-900 shadow-inner'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-50'
                }`
              }
            >
              <Map className="w-4 h-4 text-amber-500" />
              Hành Trình
            </NavLink>

            <NavLink
              to="/arena"
              onClick={playClick}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl font-title font-bold text-sm flex items-center gap-2 transition ${
                  isActive
                    ? 'bg-amber-100 text-blue-900 shadow-inner'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-50'
                }`
              }
            >
              <Swords className="w-4 h-4 text-sky-500" />
              Đấu Trường
            </NavLink>

            <NavLink
              to="/quiz"
              onClick={playClick}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl font-title font-bold text-sm flex items-center gap-2 transition ${
                  isActive
                    ? 'bg-amber-100 text-blue-900 shadow-inner'
                    : 'text-slate-600 hover:text-blue-900 hover:bg-slate-50'
                }`
              }
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              Quiz Tiết Học
            </NavLink>

            {/* Nút Quản Trị: Chỉ hiển thị khi có role Admin hoặc GLV */}
            {isAdminOrGLV && (
              <NavLink
                to="/admin"
                onClick={playClick}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-xl font-title font-bold text-xs flex items-center gap-1.5 transition border ${
                    isActive
                      ? 'bg-blue-900 text-white border-blue-950 shadow-inner'
                      : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
                  }`
                }
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                Quản Trị
              </NavLink>
            )}
          </nav>

          {/* Khu vực chức năng bên phải */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Huy hiệu số Ngọc (Gems) */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-300 rounded-2xl shadow-sm text-xs font-title font-bold text-amber-900">
              <Gem className="w-4 h-4 text-pink-500 fill-pink-400 animate-pulse" />
              <span>{totalGems}</span>
            </div>

            {/* Nút bật/tắt âm thanh */}
            <button
              onClick={() => {
                toggleMute();
                playClick();
              }}
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="p-2 text-slate-600 hover:text-blue-900 bg-slate-100 hover:bg-slate-200 rounded-2xl transition"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>

            {/* Nút gạt Sáng / Tối (Theme Toggle Switch) */}
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              onClick={() => {
                playClick();
                toggleTheme();
              }}
              title={isDark ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
              className={`relative inline-flex h-8 w-14 items-center rounded-full border transition-colors duration-200 focus:outline-none ${
                isDark
                  ? 'bg-slate-800 border-slate-600'
                  : 'bg-amber-100 border-amber-300'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 transform items-center justify-center rounded-full shadow-sm transition-transform duration-200 ${
                  isDark
                    ? 'translate-x-7 bg-slate-950 text-amber-300'
                    : 'translate-x-1 bg-white text-amber-500'
                }`}
              >
                {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </span>
            </button>

            {/* Thông tin tài khoản / Nút đăng nhập */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  onClick={playClick}
                  title="Trang thông tin cá nhân"
                  className="flex items-center gap-2 px-2.5 py-1 rounded-2xl hover:bg-amber-50 border border-transparent hover:border-amber-200 transition group"
                >
                  <div className="hidden sm:flex flex-col text-right">
                    <span className="text-xs font-title font-bold text-blue-900 group-hover:text-amber-800 leading-tight">
                      {displayName}
                    </span>
                    <span className="text-[10px] text-amber-700 font-semibold">
                      {getRoleName(user?.role)}
                    </span>
                  </div>
                  <span className="p-1.5 text-slate-500 group-hover:text-blue-900 bg-slate-100 group-hover:bg-amber-100 rounded-xl transition">
                    <UserIcon className="w-4 h-4" />
                  </span>
                </Link>
                <button
                  onClick={() => {
                    playClick();
                    logout();
                  }}
                  title="Đăng xuất"
                  className="p-2 text-slate-500 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded-2xl transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  playClick();
                  setIsAuthModalOpen(true);
                }}
                className="btn-3d-yellow text-xs px-3.5 py-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng Nhập</span>
              </button>
            )}
          </div>
        </div>

        {/* Thanh Menu Mobile dưới đáy */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-amber-100 bg-amber-50/70 text-xs font-title font-bold">
          <NavLink
            to="/journey"
            className={({ isActive }) =>
              `flex items-center gap-1.5 py-1 px-2.5 rounded-lg ${
                isActive ? 'bg-amber-200 text-blue-900' : 'text-slate-600'
              }`
            }
          >
            <Map className="w-3.5 h-3.5" />
            Hành Trình
          </NavLink>
          <NavLink
            to="/arena"
            className={({ isActive }) =>
              `flex items-center gap-1.5 py-1 px-2.5 rounded-lg ${
                isActive ? 'bg-amber-200 text-blue-900' : 'text-slate-600'
              }`
            }
          >
            <Swords className="w-3.5 h-3.5" />
            Đấu Trường
          </NavLink>
          <NavLink
            to="/quiz"
            className={({ isActive }) =>
              `flex items-center gap-1.5 py-1 px-2.5 rounded-lg ${
                isActive ? 'bg-amber-200 text-blue-900' : 'text-slate-600'
              }`
            }
          >
            <Sparkles className="w-3.5 h-3.5" />
            Quiz
          </NavLink>
          {isAdminOrGLV && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-1.5 py-1 px-3 rounded-lg ${
                  isActive ? 'bg-blue-900 text-white' : 'text-blue-900'
                }`
              }
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Quản Trị
            </NavLink>
          )}
          {!isAuthenticated && (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="text-amber-800 flex items-center gap-1 py-1 px-2"
            >
              <UserIcon className="w-3.5 h-3.5" />
              Khách
            </button>
          )}
        </div>
      </header>

      {/* Modal Đăng nhập / Đăng ký */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
