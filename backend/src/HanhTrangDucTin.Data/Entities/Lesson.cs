namespace HanhTrangDucTin.Data.Entities;

public class Lesson
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid GradeId { get; set; }
    public int LessonNumber { get; set; }
    public string Title { get; set; } = string.Empty;
    public string SummaryContent { get; set; } = string.Empty; // Nội dung tóm tắt bài học giáo lý

    // Navigation properties
    public virtual Grade Grade { get; set; } = null!;
    public virtual ICollection<Question> Questions { get; set; } = new List<Question>();
}
