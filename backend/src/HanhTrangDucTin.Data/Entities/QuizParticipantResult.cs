namespace HanhTrangDucTin.Data.Entities;

public class QuizParticipantResult
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid QuizSessionId { get; set; }
    public Guid? UserId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int Score { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
    public DateTime CompletedAt { get; set; } = DateTime.UtcNow;

    public virtual QuizSession QuizSession { get; set; } = null!;
}
