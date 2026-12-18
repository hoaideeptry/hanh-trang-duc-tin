import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Copy,
  Check,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  X,
} from 'lucide-react';
import { AdminMetadata, ExcelImportResult } from '@/types';
import { adminApi } from '@/services/api';
import { useSound } from '@/contexts/SoundContext';

interface LessonManagerProps {
  metadata: AdminMetadata | null;
  onMetadataRefresh: () => Promise<void> | void;
}

export function LessonManager({ metadata, onMetadataRefresh }: LessonManagerProps) {
  const { playClick, playCorrect, playWrong } = useSound();

  const [selectedGradeId, setSelectedGradeId] = useState<string>('');
  const [lessonNumber, setLessonNumber] = useState<number>(1);
  const [title, setTitle] = useState<string>('');
  const [summaryContent, setSummaryContent] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importResult, setImportResult] = useState<ExcelImportResult | null>(null);
  const [itemFilter, setItemFilter] = useState<'all' | 'lesson' | 'prayer'>('all');

  useEffect(() => {
    if (!selectedGradeId && metadata?.grades.length) {
      setSelectedGradeId(metadata.grades[0].id);
    }
  }, [metadata, selectedGradeId]);

  const currentGrade = metadata?.grades.find((g) => g.id === selectedGradeId);
  const lessons = currentGrade?.lessons || [];

  const isPrayerItem = (title: string) => {
    const t = title.trim().toLowerCase();
    return t.startsWith('kinh ') || t.includes('kinh cần thuộc');
  };

  const lessonOnlyList = lessons.filter((l) => !isPrayerItem(l.title));
  const prayerOnlyList = lessons.filter((l) => isPrayerItem(l.title));
  const displayedLessons =
    itemFilter === 'lesson'
      ? lessonOnlyList
      : itemFilter === 'prayer'
      ? prayerOnlyList
      : lessons;

  useEffect(() => {
    if (lessons.length > 0) {
      const maxNum = Math.max(...lessons.map((l) => l.lessonNumber));
      setLessonNumber(maxNum + 1);
    } else {
      setLessonNumber(1);
    }
  }, [selectedGradeId, lessons.length]);

  const handleCreateLesson = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedGradeId || !title.trim()) return;

    playClick();
    setIsSubmitting(true);
    try {
      await adminApi.createLesson({
        gradeId: selectedGradeId,
        lessonNumber,
        title: title.trim(),
        summaryContent: summaryContent.trim(),
      });
      setTitle('');
      setSummaryContent('');
      playCorrect();
      await onMetadataRefresh();
    } catch (err) {
      console.error('Lỗi thêm bài học:', err);
      playWrong();
      alert('Không thể thêm bài học mới.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLesson = async (id: string, lessonTitle: string) => {
    if (!confirm(`Bạn có chắc muốn xóa "${lessonTitle}"?`)) return;
    playClick();
    try {
      await adminApi.deleteLesson(id);
      await onMetadataRefresh();
    } catch (err) {
      console.error('Lỗi xóa bài học:', err);
      alert('Không thể xóa bài học (chỉ Admin mới có quyền xóa).');
    }
  };

  const handleCopyId = async (id: string) => {
    playClick();
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      alert(`LessonId: ${id}`);
    }
  };

  const handleDownloadTemplate = async () => {
    playClick();
    setIsExporting(true);
    try {
      const blob = await adminApi.downloadLessonTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'HanhTrangDucTin_MauNhapBaiHoc.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      playCorrect();
    } catch (err) {
      console.error('Lỗi tải file mẫu bài học:', err);
      playWrong();
      alert('Không thể tải file Excel mẫu.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedGradeId) return;

    playClick();
    setIsImporting(true);
    setImportResult(null);
    try {
      const result = await adminApi.importLessonsExcel(selectedGradeId, file);
      setImportResult(result);
      if (result.successCount > 0) {
        playCorrect();
        await onMetadataRefresh();
      } else {
        playWrong();
      }
    } catch (err) {
      console.error('Lỗi import Excel bài học:', err);
      playWrong();
      alert('Có lỗi xảy ra khi xử lý file Excel. Vui lòng kiểm tra lại định dạng (.xlsx).');
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-2 border-amber-200 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-title font-extrabold text-xl text-blue-950 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-500" />
            Quản Lý Khối & Bài Học Giáo Lý
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Xem danh sách bài học kèm <strong>LessonId</strong> để import Excel, hoặc thêm nhanh bài học mới cho các khối lớp còn trống.
          </p>
        </div>

        <select
          value={selectedGradeId}
          onChange={(e) => {
            playClick();
            setSelectedGradeId(e.target.value);
          }}
          className="px-3.5 py-2 text-sm bg-amber-50 border border-amber-300 rounded-xl font-bold text-blue-950 focus:outline-none"
        >
          {metadata?.grades.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} ({g.lessons.length} bài)
            </option>
          ))}
        </select>
      </div>

      {/* Khu vực Import / Export Excel danh sách bài học */}
      <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl flex-shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </span>
          <div>
            <p className="font-title font-extrabold text-xs text-blue-950">
              Nhập Danh Sách Bài Học Hàng Loạt Bằng Excel (.xlsx)
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Hỗ trợ 6 cột: <strong>STT, Mã Bài, Phần / Chuyên Mục, Tên Bài / Nội Dung, Trang Mục Lục, Ghi Chú</strong>. Nhập vào Khối đang chọn ở trên.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadTemplate}
            className="px-3.5 py-2 btn-3d-white text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isExporting ? 'Đang tải...' : 'Tải File Mẫu'}</span>
          </button>

          <label className="px-3.5 py-2 btn-3d-blue text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{isImporting ? 'Đang nhập...' : 'Nhập File Excel'}</span>
            <input
              type="file"
              accept=".xlsx"
              disabled={isImporting || !selectedGradeId}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {importResult && (
        <div
          className={`p-4 rounded-2xl border space-y-2 text-xs ${
            importResult.failedCount === 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-title font-extrabold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Kết quả nhập Excel: Thành công {importResult.successCount}/{importResult.totalRows} bài
                {importResult.failedCount > 0 ? ` • Lỗi ${importResult.failedCount} dòng` : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setImportResult(null)}
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {importResult.errors.length > 0 && (
            <div className="bg-white/80 p-2.5 rounded-xl border border-rose-200 text-[11px] text-rose-700 max-h-28 overflow-y-auto font-mono space-y-0.5">
              {importResult.errors.map((err, i) => (
                <p key={i}>⚠️ {err}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Form thêm bài học mới */}
      <form
        onSubmit={handleCreateLesson}
        className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">Số bài</label>
          <input
            type="number"
            min={0}
            required
            value={lessonNumber}
            onChange={(e) => setLessonNumber(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-bold"
          />
        </div>

        <div className="md:col-span-5">
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Tên bài học <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Bài 01: Thiên Chúa tạo dựng..."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-medium"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-bold text-slate-700 mb-1">Tóm tắt ngắn</label>
          <input
            type="text"
            value={summaryContent}
            onChange={(e) => setSummaryContent(e.target.value)}
            placeholder="Tùy chọn..."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-medium"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 px-3 btn-3d-yellow text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{isSubmitting ? 'Đang thêm...' : 'Thêm Bài'}</span>
          </button>
        </div>
      </form>

      {/* Bộ lọc tách riêng Bài học & Kinh cần thuộc */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playClick();
            setItemFilter('all');
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-title font-extrabold border transition ${
            itemFilter === 'all'
              ? 'bg-blue-900 text-white border-blue-950'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          Tất cả ({lessons.length})
        </button>
        <button
          type="button"
          onClick={() => {
            playClick();
            setItemFilter('lesson');
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-title font-extrabold border transition ${
            itemFilter === 'lesson'
              ? 'bg-amber-500 text-blue-950 border-amber-600'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          Bài học ({lessonOnlyList.length})
        </button>
        <button
          type="button"
          onClick={() => {
            playClick();
            setItemFilter('prayer');
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-title font-extrabold border transition ${
            itemFilter === 'prayer'
              ? 'bg-emerald-600 text-white border-emerald-700'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          Kinh cần thuộc ({prayerOnlyList.length})
        </button>
      </div>

      {/* Danh sách bài học */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-title font-bold">
              <th className="py-2.5 px-3 w-20 text-center">Số Bài</th>
              <th className="py-2.5 px-3">Tên Bài Học / Kinh Cần Thuộc</th>
              <th className="py-2.5 px-3 w-80">LessonId (Copy vào Excel)</th>
              <th className="py-2.5 px-3 w-16 text-right">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayedLessons.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-slate-400 font-medium">
                  Không có mục nào trong danh sách này. Hãy thêm mới hoặc nhập từ file Excel!
                </td>
              </tr>
            ) : (
              displayedLessons.map((lesson) => (
                <tr key={lesson.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3 text-center font-title font-extrabold text-amber-800">
                    {lesson.lessonNumber}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-blue-950">{lesson.title}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <code className="text-[11px] bg-slate-100 px-2 py-1 rounded-lg text-slate-700 font-mono">
                        {lesson.id}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyId(lesson.id)}
                        title="Copy LessonId"
                        className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition"
                      >
                        {copiedId === lesson.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Xóa bài học"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
