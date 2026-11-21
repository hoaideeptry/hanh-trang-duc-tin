import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Sparkles } from 'lucide-react';
import { LuceMascot } from '@/components/mascot/LuceMascot';

export function StageQuizPage() {
  const { stageId } = useParams();

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-title font-bold text-slate-500 hover:text-blue-900 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại Bản đồ Hành trình
      </Link>

      <div className="bg-white rounded-3xl p-8 border-4 border-amber-300 shadow-xl space-y-4">
        <LuceMascot mood="encourage" size="md" speechText="Sẵn sàng trả lời các câu hỏi Lời Chúa chưa nào?" />
        <h2 className="text-2xl font-title font-extrabold text-blue-950">
          Chặng Khám Phá Lời Chúa
        </h2>
        <p className="text-xs text-slate-500 font-mono">Stage ID: {stageId}</p>
        <p className="text-sm text-slate-600 font-medium">
          Màn hình làm bài trắc nghiệm tương tác với hiệu ứng âm thanh và bé Luce chấm điểm đang được hoàn thiện ở Bước 6.
        </p>

        <Link to="/" className="inline-block mt-4 py-3 px-6 btn-3d-yellow text-sm font-bold">
          <Play className="w-4 h-4 inline mr-1" />
          <Sparkles className="w-4 h-4 inline mr-1" />
          Quay lại chọn chặng khác
        </Link>
      </div>
    </div>
  );
}
