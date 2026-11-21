using HanhTrangDucTin.Data.Enums;

namespace HanhTrangDucTin.Data.Entities;

public class ArenaRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? UserId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public TnttBranch? Branch { get; set; }
    public int Score { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
    public DateTime PlayedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public virtual User? User { get; set; }
}
