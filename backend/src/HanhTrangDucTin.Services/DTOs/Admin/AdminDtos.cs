using HanhTrangDucTin.Data.Enums;

namespace HanhTrangDucTin.Services.DTOs.Admin;

public class AdminMetadataDto
{
    public List<MetadataJourneyDto> Journeys { get; set; } = new();
    public List<MetadataGradeDto> Grades { get; set; } = new();
    public List<EnumItemDto> Branches { get; set; } = new();
    public List<EnumItemDto> Difficulties { get; set; } = new();
    public List<EnumItemDto> QuestionTypes { get; set; } = new();
}

public class MetadataJourneyDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int OrderIndex { get; set; }
    public List<MetadataStageDto> Stages { get; set; } = new();
}

public class MetadataStageDto
{
    public Guid Id { get; set; }
    public int OrderIndex { get; set; }
    public string Title { get; set; } = string.Empty;
    public string BibleRef { get; set; } = string.Empty;
}

public class MetadataGradeDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int OrderIndex { get; set; }
    public List<MetadataLessonDto> Lessons { get; set; } = new();
}

public class MetadataLessonDto
{
    public Guid Id { get; set; }
    public int LessonNumber { get; set; }
    public string Title { get; set; } = string.Empty;
}

public class EnumItemDto
{
    public string Name { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class AdminQuestionFilterDto
{
    public string? Keyword { get; set; }
    public Guid? JourneyId { get; set; }
    public Guid? StageId { get; set; }
    public Guid? GradeId { get; set; }
    public Guid? LessonId { get; set; }
    public TnttBranch? Branch { get; set; }
    public DifficultyLevel? Difficulty { get; set; }
    public bool? IsActive { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

public class AdminQuestionDto
{
    public Guid Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public QuestionType QuestionType { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public TnttBranch? Branch { get; set; }
    public bool AllowShuffleOptions { get; set; }
    public bool IsActive { get; set; }
    public string Explanation { get; set; } = string.Empty;
    public string BibleCitation { get; set; } = string.Empty;
    public string LivingWordTip { get; set; } = string.Empty;
    public Guid? StageId { get; set; }
    public string? StageTitle { get; set; }
    public Guid? JourneyId { get; set; }
    public string? JourneyTitle { get; set; }
    public Guid? LessonId { get; set; }
    public string? LessonTitle { get; set; }
    public Guid? GradeId { get; set; }
    public string? GradeName { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
    public List<AdminQuestionOptionDto> Options { get; set; } = new();
}

public class AdminQuestionOptionDto
{
    public Guid Id { get; set; }
    public string OptionText { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}

public class CreateOrUpdateQuestionDto
{
    public string Content { get; set; } = string.Empty;
    public QuestionType QuestionType { get; set; } = QuestionType.MultipleChoice;
    public DifficultyLevel Difficulty { get; set; } = DifficultyLevel.Easy;
    public TnttBranch? Branch { get; set; }
    public bool AllowShuffleOptions { get; set; } = true;
    public bool IsActive { get; set; } = true;
    public string Explanation { get; set; } = string.Empty;
    public string BibleCitation { get; set; } = string.Empty;
    public string LivingWordTip { get; set; } = string.Empty;
    public Guid? StageId { get; set; }
    public Guid? LessonId { get; set; }
    public List<CreateOrUpdateOptionDto> Options { get; set; } = new();
}

public class CreateOrUpdateOptionDto
{
    public Guid? Id { get; set; }
    public string OptionText { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}

public class CreateOrUpdateJourneyDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string CoverImageUrl { get; set; } = string.Empty;
    public int OrderIndex { get; set; }
    public bool IsActive { get; set; } = true;
}

public class CreateOrUpdateStageDto
{
    public Guid JourneyId { get; set; }
    public int OrderIndex { get; set; }
    public string Title { get; set; } = string.Empty;
    public string BibleRef { get; set; } = string.Empty;
    public string IconKey { get; set; } = "scroll";
    public string ThemeColor { get; set; } = "#F59E0B";
}

public class CreateOrUpdateLessonDto
{
    public Guid GradeId { get; set; }
    public int LessonNumber { get; set; }
    public string Title { get; set; } = string.Empty;
    public string SummaryContent { get; set; } = string.Empty;
}

public class AdminCreateUserDto
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string SaintName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.GLV;
    public TnttBranch? Branch { get; set; } = TnttBranch.ThieuNhi;
}

public class AdminUserListItemDto
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string SaintName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public TnttBranch? Branch { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AdminDashboardDto
{
    public int ActiveStudentsThisWeek { get; set; }
    public int ActiveGlvThisWeek { get; set; }
    public int TotalStudents { get; set; }
    public int TotalGlv { get; set; }
    public int TotalQuestions { get; set; }
    public int ActiveQuestions { get; set; }
    public int TotalQuizSessions { get; set; }
    public int QuizPlaysThisWeek { get; set; }
    public int ArenaPlaysThisWeek { get; set; }
    public List<DashboardActivityDto> RecentActivities { get; set; } = new();
}

public class DashboardActivityDto
{
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Type { get; set; } = "quiz"; // "quiz" | "arena"
    public DateTime Timestamp { get; set; }
}

public class PagedResultDto<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)TotalCount / (PageSize > 0 ? PageSize : 10));
}

public class ExcelImportResultDto
{
    public int TotalRows { get; set; }
    public int SuccessCount { get; set; }
    public int FailedCount { get; set; }
    public List<string> Errors { get; set; } = new();
}
