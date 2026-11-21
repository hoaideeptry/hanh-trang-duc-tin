import React from 'react';

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 via-sky-50 to-blue-100 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 max-w-xl shadow-2xl border-4 border-amber-300 transform transition hover:scale-105 duration-300">
        <div className="text-6xl mb-4">🌟</div>
        <h1 className="text-3xl font-extrabold text-blue-900 mb-2">
          Hành Trang Đức Tin
        </h1>
        <p className="text-amber-800 font-semibold mb-6">
          Hành trình học Lời Chúa & Giáo Lý cùng bé Luce (Năm Thánh 2025)
        </p>
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-sm text-slate-700 space-y-2 text-left">
          <p className="font-bold text-amber-900">🧭 Giai đoạn 1:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Bản đồ hành trình mở khóa rương kho báu</li>
            <li>Đấu trường trắc nghiệm tính điểm & âm thanh sôi động</li>
            <li>Trang quản trị (Admin) import câu hỏi từ Excel</li>
          </ul>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">ASP.NET Core 10</span>
          <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold">React 19 Vite</span>
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">Tailwind CSS</span>
        </div>
      </div>
    </div>
  );
}
