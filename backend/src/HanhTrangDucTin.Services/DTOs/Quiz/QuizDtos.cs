using HanhTrangDucTin.Services.DTOs.Game;

namespace HanhTrangDucTin.Services.DTOs.Quiz;

public class QuizFilterRequestDto
{
    public string QuizType { get; set; } = "Catechism"; // "Catechism" | "Parable"
    public Guid? GradeId { get; set; }
    public List<Guid>? LessonIds { get; set; }
    public List<Guid>? StageIds { get; set; }
}

public class QuizAvailableCountResponseDto
{
    public int AvailableCount { get; set; }
}

public class CreateQuizSessionRequestDto
{
    public string? Title { get; set; }
    public string QuizType { get; set; } = "Catechism"; // "Catechism" | "Parable"
    public Guid? GradeId { get; set; }
    public List<Guid>? LessonIds { get; set; }
    public List<Guid>? StageIds { get; set; }
    public int RequestedCount { get; set; } = 10;
    public bool ShuffleQuestions { get; set; } = true;
    public bool ShuffleOptions { get; set; } = true;
    public bool ShowAnswerImmediately { get; set; } = true;
    public int TimePerQuestionSeconds { get; set; } = 15;
}

public class CreateQuizSessionResponseDto
{
    public Guid SessionId { get; set; }
    public string RoomCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string QuizType { get; set; } = string.Empty;
    public int RequestedCount { get; set; }
    public int ActualCount { get; set; }
    public int TimePerQuestionSeconds { get; set; }
    public bool ShuffleQuestions { get; set; }
    public bool ShuffleOptions { get; set; }
    public bool ShowAnswerImmediately { get; set; }
    public string? WarningMessage { get; set; }
}

public class QuizSessionDetailDto
{
    public Guid SessionId { get; set; }
    public string RoomCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string QuizType { get; set; } = string.Empty;
    public int TimePerQuestionSeconds { get; set; }
    public bool ShowAnswerImmediately { get; set; }
    public int TotalQuestions { get; set; }
    public List<StageQuestionDto> Questions { get; set; } = new();
}

public class SubmitQuizResultRequestDto
{
    public string PlayerName { get; set; } = string.Empty;
    public int Score { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
}

public class QuizParticipantResultDto
{
    public Guid Id { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int Score { get; set; }
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
    public DateTime CompletedAt { get; set; }
}

public class QuizSessionSummaryDto
{
    public Guid Id { get; set; }
    public string RoomCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string QuizType { get; set; } = string.Empty;
    public int QuestionCount { get; set; }
    public int TimePerQuestionSeconds { get; set; }
    public bool ShowAnswerImmediately { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public int ParticipantCount { get; set; }
}
