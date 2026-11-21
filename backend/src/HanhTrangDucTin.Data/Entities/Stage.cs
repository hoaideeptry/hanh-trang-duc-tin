namespace HanhTrangDucTin.Data.Entities;

public class Stage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid JourneyId { get; set; }
    public int OrderIndex { get; set; } // Thứ tự ải (1 đến 7)
    public string Title { get; set; } = string.Empty; // VD: Dụ ngôn Người Gieo Giống
    public string BibleRef { get; set; } = string.Empty; // VD: Mt 13, 1-23
    public string IconKey { get; set; } = "scroll"; // Tên icon hiển thị (scroll, seed, wheat, pearl, net...)
    public string ThemeColor { get; set; } = "#F59E0B"; // Màu chủ đạo của chặng

    // Navigation properties
    public virtual Journey Journey { get; set; } = null!;
    public virtual ICollection<Question> Questions { get; set; } = new List<Question>();
    public virtual ICollection<UserStageProgress> UserProgresses { get; set; } = new List<UserStageProgress>();
}
