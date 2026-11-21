using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Game;

namespace HanhTrangDucTin.Services.DTOs.Arena;

public class ArenaQuestionDto
{
    public Guid Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public QuestionType QuestionType { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public string BibleCitation { get; set; } = string.Empty;
    public List<OptionDto> Options { get; set; } = new();
}

public class ArenaSubmitRequestDto
{
    public string? PlayerName { get; set; }
    public TnttBranch? Branch { get; set; }
    public int Score { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
}

public class ArenaRecordDto
{
    public Guid Id { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public TnttBranch? Branch { get; set; }
    public int Score { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
    public DateTime PlayedAt { get; set; }
    public bool IsCurrentUser { get; set; }
}
