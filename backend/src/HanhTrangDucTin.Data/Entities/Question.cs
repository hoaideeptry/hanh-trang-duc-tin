using HanhTrangDucTin.Data.Enums;

namespace HanhTrangDucTin.Data.Entities;

public class Question
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Content { get; set; } = string.Empty; // Nội dung câu hỏi
    public QuestionType QuestionType { get; set; } = QuestionType.MultipleChoice;
    public DifficultyLevel Difficulty { get; set; } = DifficultyLevel.Easy;
    public TnttBranch? Branch { get; set; } // Ngành TNTT phù hợp
    public bool AllowShuffleOptions { get; set; } = true; // Mặc định true; false nếu có đáp án 'Tất cả đều đúng/sai'
    public bool IsActive { get; set; } = true; // Bật / Tắt câu hỏi
    public string Explanation { get; set; } = string.Empty; // Lời giải thích ý nghĩa đức tin
    public string BibleCitation { get; set; } = string.Empty; // Dẫn chiếu Kinh Thánh (VD: Mt 13, 23)
    public string LivingWordTip { get; set; } = string.Empty; // Gợi ý Sống Lời Chúa thực hành trong tuần
    public Guid? LessonId { get; set; } // Liên kết bài giáo lý (GĐ 2)
    public Guid? StageId { get; set; } // Liên kết chặng chơi Kinh Thánh (GĐ 1)
    public Guid? CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual Lesson? Lesson { get; set; }
    public virtual Stage? Stage { get; set; }
    public virtual User? CreatedByUser { get; set; }
    public virtual ICollection<QuestionOption> Options { get; set; } = new List<QuestionOption>();
}
