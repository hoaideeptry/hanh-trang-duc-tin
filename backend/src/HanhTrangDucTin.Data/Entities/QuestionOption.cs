namespace HanhTrangDucTin.Data.Entities;

public class QuestionOption
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid QuestionId { get; set; }
    public string OptionText { get; set; } = string.Empty;
    public bool IsCorrect { get; set; } = false;

    // Navigation property
    public virtual Question Question { get; set; } = null!;
}
