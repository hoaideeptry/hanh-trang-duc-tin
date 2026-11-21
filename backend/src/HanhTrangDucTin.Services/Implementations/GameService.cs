using HanhTrangDucTin.Data.Context;
using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Services.Implementations;

public class GameService : IGameService
{
    private readonly AppDbContext _context;

    public GameService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<JourneyDto>> GetJourneysAsync(Guid? currentUserId)
    {
        var journeys = await _context.Journeys
            .Where(j => j.IsActive)
            .OrderBy(j => j.OrderIndex)
            .Include(j => j.Stages.OrderBy(s => s.OrderIndex))
                .ThenInclude(s => s.Questions)
            .ToListAsync();

        // Lấy tiến độ của user nếu đã đăng nhập
        Dictionary<Guid, UserStageProgress>? userProgresses = null;
        if (currentUserId.HasValue)
        {
            userProgresses = await _context.UserStageProgresses
                .Where(p => p.UserId == currentUserId.Value)
                .ToDictionaryAsync(p => p.StageId);
        }

        return journeys.Select(j => new JourneyDto
        {
            Id = j.Id,
            Title = j.Title,
            Description = j.Description,
            CoverImageUrl = j.CoverImageUrl,
            OrderIndex = j.OrderIndex,
            IsActive = j.IsActive,
            TotalStages = j.Stages.Count,
            Stages = j.Stages.Select(s =>
            {
                UserStageProgress? prog = null;
                var hasProgress = userProgresses != null && userProgresses.TryGetValue(s.Id, out prog);
                return new StageSummaryDto
                {
                    Id = s.Id,
                    OrderIndex = s.OrderIndex,
                    Title = s.Title,
                    BibleRef = s.BibleRef,
                    IconKey = s.IconKey,
                    ThemeColor = s.ThemeColor,
                    IsCompleted = hasProgress && prog != null && prog.IsCompleted,
                    BestScore = hasProgress && prog != null ? prog.BestScore : 0,
                    GemsEarned = hasProgress && prog != null ? prog.GemsEarned : 0,
                    TotalQuestions = s.Questions.Count
                };
            }).ToList()
        }).ToList();
    }

    public async Task<List<StageQuestionDto>> GetStageQuestionsAsync(Guid stageId, TnttBranch? branch)
    {
        var query = _context.Questions
            .Where(q => q.StageId == stageId && q.IsActive);

        if (branch.HasValue)
        {
            query = query.Where(q => q.Branch == null || q.Branch == branch.Value);
        }

        var questions = await query
            .Include(q => q.Options)
            .ToListAsync();

        // Fallback: nếu lọc theo branch mà chưa có câu nào, lấy tất cả câu hỏi của chặng đó (đang Active) để không bị màn hình trống
        if (questions.Count == 0 && branch.HasValue)
        {
            questions = await _context.Questions
                .Where(q => q.StageId == stageId && q.IsActive)
                .Include(q => q.Options)
                .ToListAsync();
        }

        var random = new Random();

        return questions.Select(q =>
        {
            // Trộn đáp án nếu AllowShuffleOptions == true; nếu false thì giữ nguyên thứ tự
            var optionsList = q.Options.Select(o => new OptionDto
            {
                Id = o.Id,
                OptionText = o.OptionText
            }).ToList();

            if (q.AllowShuffleOptions)
            {
                optionsList = optionsList.OrderBy(_ => random.Next()).ToList();
            }

            return new StageQuestionDto
            {
                Id = q.Id,
                Content = q.Content,
                QuestionType = q.QuestionType,
                Difficulty = q.Difficulty,
                BibleCitation = q.BibleCitation,
                Options = optionsList
            };
        }).ToList();
    }

    public async Task<CheckAnswerResponseDto> CheckAnswerAsync(CheckAnswerRequestDto request)
    {
        var question = await _context.Questions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == request.QuestionId);

        if (question == null)
        {
            throw new KeyNotFoundException("Không tìm thấy câu hỏi yêu cầu.");
        }

        var selectedOption = question.Options.FirstOrDefault(o => o.Id == request.SelectedOptionId);
        var correctOption = question.Options.FirstOrDefault(o => o.IsCorrect);

        var isCorrect = selectedOption != null && selectedOption.IsCorrect;

        return new CheckAnswerResponseDto
        {
            IsCorrect = isCorrect,
            CorrectOptionId = correctOption?.Id ?? Guid.Empty,
            Explanation = question.Explanation,
            BibleCitation = question.BibleCitation,
            LivingWordTip = question.LivingWordTip
        };
    }

    public async Task<CompleteStageResponseDto> CompleteStageAsync(Guid stageId, Guid? currentUserId, CompleteStageRequestDto request)
    {
        var stage = await _context.Stages.FindAsync(stageId);
        if (stage == null)
        {
            throw new KeyNotFoundException("Chặng hành hương không tồn tại.");
        }

        if (currentUserId.HasValue)
        {
            var progress = await _context.UserStageProgresses
                .FirstOrDefaultAsync(p => p.UserId == currentUserId.Value && p.StageId == stageId);

            if (progress == null)
            {
                progress = new UserStageProgress
                {
                    Id = Guid.NewGuid(),
                    UserId = currentUserId.Value,
                    StageId = stageId,
                    IsCompleted = true,
                    BestScore = request.Score,
                    GemsEarned = request.GemsEarned,
                    UpdatedAt = DateTime.UtcNow
                };
                await _context.UserStageProgresses.AddAsync(progress);
            }
            else
            {
                progress.IsCompleted = true;
                if (request.Score > progress.BestScore)
                {
                    progress.BestScore = request.Score;
                }
                progress.GemsEarned += request.GemsEarned;
                progress.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return new CompleteStageResponseDto
            {
                IsCompleted = true,
                BestScore = progress.BestScore,
                GemsEarned = progress.GemsEarned,
                Message = "Chúc mừng bạn đã hoàn thành chặng và mở khóa kho báu Lời Chúa!"
            };
        }

        // Chế độ Khách (Guest)
        return new CompleteStageResponseDto
        {
            IsCompleted = true,
            BestScore = request.Score,
            GemsEarned = request.GemsEarned,
            Message = "Tuyệt vời! Bạn đang chơi chế độ Khách. Đăng nhập để lưu tiến độ và kho báu nhé!"
        };
    }
}
