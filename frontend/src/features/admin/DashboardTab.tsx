import { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  FileQuestion,
  Sparkles,
  Swords,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { AdminDashboard } from '@/types';
import { adminApi } from '@/services/api';
import { useSound } from '@/contexts/SoundContext';

export function DashboardTab() {
  const { playClick } = useSound();
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getDashboard();
      setData(res);
    } catch (err) {
      console.error('Lỗi tải Dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (isLoading && !data) {
    return (
      <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center text-sm font-bold text-slate-500">
        Đang tải dữ liệu tổng quan trong tuần...
      </div>
    );
  }

  const cards = [
    {
      label: 'Thiếu Nhi Hoạt Động (Tuần)',
      value: data?.activeStudentsThisWeek ?? 0,
      sub: `Tổng số đã đăng ký: ${data?.totalStudents ?? 0}`,
      icon: Users,
      color: 'text-sky-600 bg-sky-50 border-sky-200',
    },
    {
      label: 'GLV / Admin Hoạt Động (Tuần)',
      value: data?.activeGlvThisWeek ?? 0,
      sub: `Tổng GLV & Admin: ${data?.totalGlv ?? 0}`,
      icon: ShieldCheck,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      label: 'Bộ Câu Hỏi Đang Bật',
      value: data?.activeQuestions ?? 0,
      sub: `Tổng cộng: ${data?.totalQuestions ?? 0} câu hỏi`,
      icon: FileQuestion,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Lượt Thi Quiz & Đấu Trường (Tuần)',
      value: (data?.quizPlaysThisWeek ?? 0) + (data?.arenaPlaysThisWeek ?? 0),
      sub: `${data?.totalQuizSessions ?? 0} phòng Quiz đã tạo`,
      icon: Swords,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500 font-medium">
          Số liệu thống kê trong 7 ngày gần nhất trên toàn hệ thống
        </p>
        <button
          type="button"
          onClick={() => {
            playClick();
            loadDashboard();
          }}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* 4 Thẻ KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{card.label}</span>
                <span className={`p-2 rounded-xl border ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="font-title text-3xl font-black text-blue-950">{card.value}</div>
              <p className="text-[11px] font-semibold text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Hoạt động gần đây */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-title font-extrabold text-base text-blue-950 flex items-center gap-2">
          <Activity className="w-5 h-5 text-sky-600" />
          Hoạt Động Phòng Quiz Gần Đây
        </h3>

        {!data?.recentActivities.length ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            Chưa có hoạt động phòng Quiz nào gần đây.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentActivities.map((act, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-bold text-blue-950">{act.title}</p>
                    <p className="text-slate-500">{act.subtitle}</p>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {new Date(act.timestamp).toLocaleDateString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
