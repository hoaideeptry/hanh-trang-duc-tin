import { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Trash2,
  Copy,
  Check,
  Trophy,
  RefreshCw,
  Users,
  X,
  ClipboardList,
} from 'lucide-react';
import { QuizSessionSummary, QuizParticipantResult } from '@/types';
import { quizApi } from '@/services/api';
import { useSound } from '@/contexts/SoundContext';

export function QuizSessionManager() {
  const { playClick, playCorrect, playWrong } = useSound();

  const [sessions, setSessions] = useState<QuizSessionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal xem Bảng xếp hạng của phòng
  const [selectedSession, setSelectedSession] = useState<QuizSessionSummary | null>(null);
  const [leaderboard, setLeaderboard] = useState<QuizParticipantResult[]>([]);
  const [isLoadingLb, setIsLoadingLb] = useState(false);

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      const data = await quizApi.getSessions();
      setSessions(data);
    } catch (err) {
      console.error('Lỗi tải danh sách phòng Quiz:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleToggleActive = async (session: QuizSessionSummary) => {
    playClick();
    try {
      const nextActive = !session.isActive;
      await quizApi.toggleSessionActive(session.id, nextActive);
      setSessions((prev) =>
        prev.map((s) => (s.id === session.id ? { ...s, isActive: nextActive } : s))
      );
      playCorrect();
    } catch (err) {
      console.error('Lỗi khóa/mở phòng Quiz:', err);
      playWrong();
    }
  };

  const handleDelete = async (session: QuizSessionSummary) => {
    if (!confirm(`Bạn có chắc muốn xóa phòng Quiz "${session.title}" (Mã: ${session.roomCode})?`)) {
      return;
    }
    playClick();
    try {
      await quizApi.deleteSession(session.id);
      setSessions((prev) => prev.filter((s) => s.id !== session.id));
    } catch (err) {
      console.error('Lỗi xóa phòng Quiz:', err);
      alert('Không thể xóa phòng Quiz.');
    }
  };

  const handleCopyLink = async (roomCode: string) => {
    playClick();
    const url = `${window.location.origin}/quiz/${roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(roomCode);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      alert(`Link phòng Quiz: ${url}`);
    }
  };

  const openLeaderboard = async (session: QuizSessionSummary) => {
    playClick();
    setSelectedSession(session);
    setIsLoadingLb(true);
    try {
      const data = await quizApi.getLeaderboard(session.roomCode);
      setLeaderboard(data);
    } catch (err) {
      console.error('Lỗi tải BXH phòng Quiz:', err);
    } finally {
      setIsLoadingLb(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-2 border-sky-200 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-title font-extrabold text-xl text-blue-950 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-sky-600" />
            Quản Lý Các Phòng Quiz Đã Tạo
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Theo dõi lượt làm bài, xem bảng xếp hạng và <strong>Khóa phòng</strong> ngay khi hết thời gian làm bài.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            loadSessions();
          }}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-title font-bold">
              <th className="py-3 px-3 w-28">Mã Phòng</th>
              <th className="py-3 px-3 min-w-[200px]">Tên Bài Quiz / Chế Độ</th>
              <th className="py-3 px-3 w-28 text-center">Số Câu / Giờ</th>
              <th className="py-3 px-3 w-28 text-center">Lượt Thi</th>
              <th className="py-3 px-3 w-36 text-center">Trạng Thái</th>
              <th className="py-3 px-3 w-24 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 font-bold">
                  Đang tải danh sách phòng Quiz...
                </td>
              </tr>
            ) : sessions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                  Chưa có phòng Quiz nào được tạo. Hãy sang tab "Tạo Quiz Tiết Học" để tạo phòng mới!
                </td>
              </tr>
            ) : (
              sessions.map((s) => (
                <tr
                  key={s.id}
                  className={`transition ${!s.isActive ? 'opacity-65 bg-slate-50/70' : 'hover:bg-slate-50/80'}`}
                >
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-title font-black text-sm tracking-wider text-blue-950 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
                        {s.roomCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(s.roomCode)}
                        title="Copy link phòng Quiz"
                        className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition"
                      >
                        {copiedCode === s.roomCode ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="py-3 px-3 space-y-1">
                    <p className="font-title font-bold text-blue-950 text-sm">{s.title}</p>
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                        {s.quizType === 'Parable' ? 'Dụ ngôn' : 'Giáo lý'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border ${
                          s.showAnswerImmediately
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-sky-50 text-sky-800 border-sky-200'
                        }`}
                      >
                        {s.showAnswerImmediately ? 'Ôn tập' : 'Kiểm tra'}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-3 text-center font-bold text-slate-600">
                    <div>{s.questionCount} câu</div>
                    <div className="text-[10px] text-slate-400">{s.timePerQuestionSeconds}s / câu</div>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => openLeaderboard(s)}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl font-bold inline-flex items-center gap-1 transition"
                    >
                      <Users className="w-3.5 h-3.5 text-amber-600" />
                      <span>{s.participantCount}</span>
                    </button>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(s)}
                      title={
                        s.isActive
                          ? 'Đang mở cho thiếu nhi vào làm bài (Click để Khóa phòng)'
                          : 'Đã khóa phòng (Click để Mở lại)'
                      }
                      className={`px-3 py-1.5 rounded-xl border text-xs font-title font-bold inline-flex items-center gap-1.5 transition ${
                        s.isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
                      }`}
                    >
                      {s.isActive ? (
                        <>
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Đang mở</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Đã khóa</span>
                        </>
                      )}
                    </button>
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openLeaderboard(s)}
                        title="Xem Bảng xếp hạng"
                        className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                      >
                        <Trophy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        title="Xóa phòng Quiz"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal xem Bảng xếp hạng phòng */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border-4 border-amber-300 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-title font-extrabold text-lg text-blue-950 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Bảng Điểm: {selectedSession.title} ({selectedSession.roomCode})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isLoadingLb ? (
              <div className="py-8 text-center text-xs text-slate-500">Đang tải bảng điểm...</div>
            ) : leaderboard.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Chưa có thiếu nhi nào hoàn thành bài Quiz này.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {leaderboard.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-xs ${
                      idx === 0
                        ? 'bg-amber-100 border-amber-300 font-extrabold'
                        : 'bg-slate-50 border-slate-200 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 text-center text-sm">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                      </span>
                      <span className="text-blue-950">{item.playerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-amber-800">{item.score} đ</span>
                      <span className="text-[10px] text-slate-400">
                        ({item.correctCount}/{item.totalQuestions})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
