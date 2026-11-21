namespace HanhTrangDucTin.Data.Entities;

public class UserStageProgress
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public Guid StageId { get; set; }
    public bool IsCompleted { get; set; } = false;
    public int BestScore { get; set; } = 0;
    public int GemsEarned { get; set; } = 0; // Ngọc/Kho báu Luce mở khóa
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual User User { get; set; } = null!;
    public virtual Stage Stage { get; set; } = null!;
}
