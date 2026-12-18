using System.Text.Json;
using HanhTrangDucTin.Data.Context;
using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.DTOs.Quiz;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Services.Implementations;

public class QuizService : IQuizService
{
    private readonly AppDbContext _context;

    public QuizService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<int> CountAvailableQuestionsAsync(QuizFilterRequestDto filter)
    {
        var query = BuildFilteredQuery(filter);
        return await query.CountAsync();
    }

    public async Task<CreateQuizSessionResponseDto> CreateQuizSessionAsync(CreateQuizSessionRequestDto request, Guid? createdByUserId)
    {
        var filter = new QuizFilterRequestDto
        {
            QuizType = request.QuizType,
            GradeId = request.GradeId,
            LessonIds = request.LessonIds,
            StageIds = request.StageIds
        };

        var matchingIds = await BuildFilteredQuery(filter)
            .OrderBy(q => q.CreatedAt)
            .Select(q => q.Id)
            .ToListAsync();

        if (matchingIds.Count == 0)
        {
            throw new InvalidOperationException("Không tìm thấy câu hỏi nào đang bật (IsActive) phù hợp với điều kiện đã chọn.");
        }

        var requestedCount = Math.Clamp(request.RequestedCount, 1, 100);
        var actualCount = Math.Min(requestedCount, matchingIds.Count);

        var selectedIds = request.ShuffleQuestions
            ? matchingIds.OrderBy(_ => Random.Shared.Next()).Take(actualCount).ToList()
            : matchingIds.Take(actualCount).ToList();

        var roomCode = await GenerateUniqueRoomCodeAsync();
        var defaultTitle = request.QuizType.Equals("Parable", StringComparison.OrdinalIgnoreCase)
            ? "Quiz Dụ Ngôn Kinh Thánh"
            : "Quiz Giáo Lý Tiết Học";

        var session = new QuizSession
        {
            Id = Guid.NewGuid(),
            RoomCode = roomCode,
            Title = string.IsNullOrWhiteSpace(request.Title) ? defaultTitle : request.Title.Trim(),
            QuizType = request.QuizType.Equals("Parable", StringComparison.OrdinalIgnoreCase) ? "Parable" : "Catechism",
            QuestionIdsJson = JsonSerializer.Serialize(selectedIds),
            ShuffleQuestions = request.ShuffleQuestions,
            ShuffleOptions = request.ShuffleOptions,
            ShowAnswerImmediately = request.ShowAnswerImmediately,
            TimePerQuestionSeconds = request.TimePerQuestionSeconds <= 0 ? 0 : Math.Clamp(request.TimePerQuestionSeconds, 5, 120),
            CreatedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };

        await _context.QuizSessions.AddAsync(session);
        await _context.SaveChangesAsync();

        string? warning = null;
        if (actualCount < requestedCount)
        {
            warning = $"Ngân hàng câu hỏi hiện chỉ có {actualCount} câu phù hợp (yêu cầu {requestedCount} câu). Hệ thống đã tự động lấy tối đa {actualCount} câu.";
        }

        return new CreateQuizSessionResponseDto
        {
            SessionId = session.Id,
            RoomCode = session.RoomCode,
            Title = session.Title,
            QuizType = session.QuizType,
            RequestedCount = requestedCount,
            ActualCount = actualCount,
            TimePerQuestionSeconds = session.TimePerQuestionSeconds,
            ShuffleQuestions = session.ShuffleQuestions,
            ShuffleOptions = session.ShuffleOptions,
            ShowAnswerImmediately = session.ShowAnswerImmediately,
            WarningMessage = warning
        };
    }

    public async Task<QuizSessionDetailDto> GetQuizSessionByCodeAsync(string roomCode)
    {
        var code = roomCode.Trim().ToUpperInvariant();
        var session = await _context.QuizSessions
            .FirstOrDefaultAsync(s => s.RoomCode == code && s.IsActive);

        if (session == null)
        {
            throw new KeyNotFoundException($"Không tìm thấy phòng Quiz với mã '{code}' hoặc phòng đã đóng.");
        }

        var questionIds = JsonSerializer.Deserialize<List<Guid>>(session.QuestionIdsJson) ?? new List<Guid>();
        var questions = await _context.Questions
            .Include(q => q.Options)
            .Where(q => questionIds.Contains(q.Id) && q.IsActive)
            .ToListAsync();

        // Giữ đúng thứ tự đã lưu trong session
        var questionMap = questions.ToDictionary(q => q.Id);
        var orderedQuestions = questionIds
            .Where(id => questionMap.ContainsKey(id))
            .Select(id => questionMap[id])
            .ToList();

        var questionDtos = orderedQuestions.Select(q =>
        {
            var opts = q.Options.ToList();
            if (session.ShuffleOptions && q.AllowShuffleOptions)
            {
                opts = opts.OrderBy(_ => Random.Shared.Next()).ToList();
            }

            return new StageQuestionDto
            {
                Id = q.Id,
                Content = q.Content,
                QuestionType = q.QuestionType,
                Difficulty = q.Difficulty,
                BibleCitation = q.BibleCitation,
                Options = opts.Select(o => new OptionDto
                {
                    Id = o.Id,
                    OptionText = o.OptionText
                }).ToList()
            };
        }).ToList();

        return new QuizSessionDetailDto
        {
            SessionId = session.Id,
            RoomCode = session.RoomCode,
            Title = session.Title,
            QuizType = session.QuizType,
            TimePerQuestionSeconds = session.TimePerQuestionSeconds,
            ShowAnswerImmediately = session.ShowAnswerImmediately,
            TotalQuestions = questionDtos.Count,
            Questions = questionDtos
        };
    }

    public async Task<CheckAnswerResponseDto> CheckAnswerAsync(CheckAnswerRequestDto request)
    {
        var question = await _context.Questions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == request.QuestionId);

        if (question == null)
        {
            throw new KeyNotFoundException("Không tìm thấy câu hỏi.");
        }

        var correctOption = question.Options.FirstOrDefault(o => o.IsCorrect);
        var isCorrect = correctOption != null && correctOption.Id == request.SelectedOptionId;

        return new CheckAnswerResponseDto
        {
            IsCorrect = isCorrect,
            CorrectOptionId = correctOption?.Id ?? Guid.Empty,
            Explanation = question.Explanation,
            BibleCitation = question.BibleCitation,
            LivingWordTip = question.LivingWordTip
        };
    }

    public async Task<List<QuizParticipantResultDto>> SubmitResultAsync(string roomCode, SubmitQuizResultRequestDto request, Guid? userId)
    {
        var code = roomCode.Trim().ToUpperInvariant();
        var session = await _context.QuizSessions.FirstOrDefaultAsync(s => s.RoomCode == code);
        if (session == null)
        {
            throw new KeyNotFoundException($"Không tìm thấy phòng Quiz '{code}'.");
        }

        var result = new QuizParticipantResult
        {
            Id = Guid.NewGuid(),
            QuizSessionId = session.Id,
            UserId = userId,
            PlayerName = string.IsNullOrWhiteSpace(request.PlayerName) ? "Thiếu nhi ẩn danh" : request.PlayerName.Trim(),
            Score = request.Score,
            CorrectCount = request.CorrectCount,
            TotalQuestions = request.TotalQuestions,
            CompletedAt = DateTime.UtcNow
        };

        await _context.QuizParticipantResults.AddAsync(result);
        await _context.SaveChangesAsync();

        return await GetLeaderboardAsync(code);
    }

    public async Task<List<QuizParticipantResultDto>> GetLeaderboardAsync(string roomCode)
    {
        var code = roomCode.Trim().ToUpperInvariant();
        return await _context.QuizParticipantResults
            .Where(r => r.QuizSession.RoomCode == code)
            .OrderByDescending(r => r.Score)
            .ThenByDescending(r => r.CorrectCount)
            .ThenBy(r => r.CompletedAt)
            .Take(50)
            .Select(r => new QuizParticipantResultDto
            {
                Id = r.Id,
                PlayerName = r.PlayerName,
                Score = r.Score,
                CorrectCount = r.CorrectCount,
                TotalQuestions = r.TotalQuestions,
                CompletedAt = r.CompletedAt
            })
            .ToListAsync();
    }

    public async Task<List<QuizSessionSummaryDto>> GetAllSessionsAsync()
    {
        var sessions = await _context.QuizSessions
            .Include(s => s.Results)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

        return sessions.Select(s =>
        {
            var qIds = JsonSerializer.Deserialize<List<Guid>>(s.QuestionIdsJson);
            return new QuizSessionSummaryDto
            {
                Id = s.Id,
                RoomCode = s.RoomCode,
                Title = s.Title,
                QuizType = s.QuizType,
                QuestionCount = qIds?.Count ?? 0,
                TimePerQuestionSeconds = s.TimePerQuestionSeconds,
                ShowAnswerImmediately = s.ShowAnswerImmediately,
                IsActive = s.IsActive,
                CreatedAt = s.CreatedAt,
                ParticipantCount = s.Results.Count
            };
        }).ToList();
    }

    public async Task<bool> ToggleSessionActiveAsync(Guid id, bool isActive)
    {
        var session = await _context.QuizSessions.FindAsync(id);
        if (session == null) return false;

        session.IsActive = isActive;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteSessionAsync(Guid id)
    {
        var session = await _context.QuizSessions.FindAsync(id);
        if (session == null) return false;

        _context.QuizSessions.Remove(session);
        await _context.SaveChangesAsync();
        return true;
    }

    private IQueryable<Question> BuildFilteredQuery(QuizFilterRequestDto filter)
    {
        var query = _context.Questions.Where(q => q.IsActive);

        if (filter.QuizType.Equals("Parable", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(q => q.StageId != null);
            if (filter.StageIds != null && filter.StageIds.Count > 0)
            {
                query = query.Where(q => q.StageId.HasValue && filter.StageIds.Contains(q.StageId.Value));
            }
        }
        else
        {
            query = query.Where(q => q.LessonId != null);
            if (filter.LessonIds != null && filter.LessonIds.Count > 0)
            {
                query = query.Where(q => q.LessonId.HasValue && filter.LessonIds.Contains(q.LessonId.Value));
            }
            else if (filter.GradeId.HasValue)
            {
                query = query.Where(q => q.Lesson != null && q.Lesson.GradeId == filter.GradeId.Value);
            }
        }

        return query;
    }

    private async Task<string> GenerateUniqueRoomCodeAsync()
    {
        for (int i = 0; i < 10; i++)
        {
            var code = Random.Shared.Next(100000, 999999).ToString();
            var exists = await _context.QuizSessions.AnyAsync(s => s.RoomCode == code);
            if (!exists) return code;
        }
        return Guid.NewGuid().ToString("N")[..6].ToUpperInvariant();
    }
}
