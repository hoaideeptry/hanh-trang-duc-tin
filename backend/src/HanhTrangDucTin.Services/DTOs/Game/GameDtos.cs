using HanhTrangDucTin.Data.Enums;

namespace HanhTrangDucTin.Services.DTOs.Game;

public class OptionDto
{
    public Guid Id { get; set; }
    public string OptionText { get; set; } = string.Empty;
}

public class StageQuestionDto
{
    public Guid Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public QuestionType QuestionType { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public string BibleCitation { get; set; } = string.Empty;
    public List<OptionDto> Options { get; set; } = new();
}

public class StageSummaryDto
{
    public Guid Id { get; set; }
    public int OrderIndex { get; set; }
    public string Title { get; set; } = string.Empty;
    public string BibleRef { get; set; } = string.Empty;
    public string IconKey { get; set; } = string.Empty;
    public string ThemeColor { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public int BestScore { get; set; }
    public int GemsEarned { get; set; }
    public int TotalQuestions { get; set; }
}

public class JourneyDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string CoverImageUrl { get; set; } = string.Empty;
    public int OrderIndex { get; set; }
    public bool IsActive { get; set; }
    public int TotalStages { get; set; }
    public List<StageSummaryDto> Stages { get; set; } = new();
}

public class CheckAnswerRequestDto
{
    public Guid QuestionId { get; set; }
    public Guid SelectedOptionId { get; set; }
}

public class CheckAnswerResponseDto
{
    public bool IsCorrect { get; set; }
    public Guid CorrectOptionId { get; set; }
    public string Explanation { get; set; } = string.Empty;
    public string BibleCitation { get; set; } = string.Empty;
    public string LivingWordTip { get; set; } = string.Empty;
}

public class CompleteStageRequestDto
{
    public int Score { get; set; }
    public int GemsEarned { get; set; }
}

public class CompleteStageResponseDto
{
    public bool IsCompleted { get; set; }
    public int BestScore { get; set; }
    public int GemsEarned { get; set; }
    public string Message { get; set; } = string.Empty;
}
