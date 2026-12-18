import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { SoundProvider } from '@/contexts/SoundContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { Header } from '@/components/common/Header';
import { HomePage } from '@/features/home/HomePage';
import { MapPage } from '@/features/journey/MapPage';
import { StagePlayPage } from '@/features/journey/StagePlayPage';
import { ArenaPage } from '@/features/arena/ArenaPage';
import { AdminPage } from '@/features/admin/AdminPage';
import { QuizPlayPage } from '@/features/quiz/QuizPlayPage';
import { ProfilePage } from '@/features/profile/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SoundProvider>
            <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:bg-gradient-to-br font-body text-slate-800 dark:text-slate-100">
            {/* Thanh điều hướng Header */}
            <Header />

            {/* Nội dung chính theo Route */}
            <main className="flex-1 pb-16">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/journey" element={<MapPage />} />
                <Route path="/stage/:stageId" element={<StagePlayPage />} />
                <Route path="/arena" element={<ArenaPage />} />
                <Route path="/quiz" element={<QuizPlayPage />} />
                <Route path="/quiz/:roomCode" element={<QuizPlayPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer phong cách Công giáo thân thiện */}
            <footer className="py-6 border-t border-slate-200 bg-white text-center text-xs font-semibold text-slate-600 space-y-1">
              <p className="font-title text-amber-800">
                ✨ Hành Trang Đức Tin • Cùng bé Luce Hành Hương Lời Chúa ✨
              </p>
              <p className="text-[11px] text-slate-600">
                Những Người Lữ Hành Của Hy Vọng • Giáo trình Giáo phận Xuân Lộc
              </p>
            </footer>
          </div>
        </SoundProvider>
      </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
