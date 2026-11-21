import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { SoundProvider } from '@/contexts/SoundContext';
import { Header } from '@/components/common/Header';
import { MapPage } from '@/features/journey/MapPage';
import { StagePlayPage } from '@/features/journey/StagePlayPage';
import { ArenaPage } from '@/features/arena/ArenaPage';
import { AdminPage } from '@/features/admin/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SoundProvider>
          <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/80 via-sky-50/50 to-amber-100/70 font-body text-slate-800">
            {/* Thanh điều hướng Header */}
            <Header />

            {/* Nội dung chính theo Route */}
            <main className="flex-1 pb-16">
              <Routes>
                <Route path="/" element={<MapPage />} />
                <Route path="/journey" element={<Navigate to="/" replace />} />
                <Route path="/stage/:stageId" element={<StagePlayPage />} />
                <Route path="/arena" element={<ArenaPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer phong cách Công giáo thân thiện */}
            <footer className="py-6 border-t border-amber-200/80 bg-white/60 text-center text-xs font-semibold text-slate-500 space-y-1">
              <p className="font-title text-amber-900">
                ✨ Hành Trang Đức Tin • Cùng bé Luce Hành Hương Lời Chúa ✨
              </p>
              <p className="text-[11px] text-slate-400">
                 Những Người Lữ Hành Của Hy Vọng • Giáo trình Giáo phận Xuân Lộc
              </p>
            </footer>
          </div>
        </SoundProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
