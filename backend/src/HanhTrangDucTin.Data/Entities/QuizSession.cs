namespace HanhTrangDucTin.Data.Entities;

public class QuizSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string RoomCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string QuizType { get; set; } = "Catechism"; // "Catechism" | "Parable"
    public string QuestionIdsJson { get; set; } = "[]";
    public bool ShuffleQuestions { get; set; } = true;
    public bool ShuffleOptions { get; set; } = true;
    public bool ShowAnswerImmediately { get; set; } = true;
    public int TimePerQuestionSeconds { get; set; } = 15;
    public Guid? CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;

    public virtual ICollection<QuizParticipantResult> Results { get; set; } = new List<QuizParticipantResult>();
}
