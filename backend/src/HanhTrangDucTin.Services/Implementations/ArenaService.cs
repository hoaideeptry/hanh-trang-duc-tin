using HanhTrangDucTin.Data.Context;
using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Arena;
using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Services.Implementations;

public class ArenaService : IArenaService
{
    private readonly AppDbContext _context;

    public ArenaService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<ArenaQuestionDto>> GetArenaQuestionsAsync(TnttBranch? branch, int count = 10)
    {
        var query = _context.Questions.Where(q => q.IsActive).AsQueryable();

        if (branch.HasValue)
        {
            query = query.Where(q => q.Branch == null || q.Branch == branch.Value);
        }

        var allQuestions = await query
            .Include(q => q.Options)
            .ToListAsync();

        // Fallback: nếu lọc theo branch mà chưa có câu nào, lấy từ toàn bộ ngân hàng câu hỏi (đang Active) để không bị trống
        if (allQuestions.Count == 0 && branch.HasValue)
        {
            allQuestions = await _context.Questions
                .Where(q => q.IsActive)
                .Include(q => q.Options)
                .ToListAsync();
        }

        var random = new Random();

        // Lấy ngẫu nhiên 'count' câu hỏi
        var selectedQuestions = allQuestions
            .OrderBy(_ => random.Next())
            .Take(count)
            .ToList();

        return selectedQuestions.Select(q =>
        {
            var optionsList = q.Options.Select(o => new OptionDto
            {
                Id = o.Id,
                OptionText = o.OptionText
            }).ToList();

            if (q.AllowShuffleOptions)
            {
                optionsList = optionsList.OrderBy(_ => random.Next()).ToList();
            }

            return new ArenaQuestionDto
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

    public async Task<ArenaRecordDto> SubmitArenaRecordAsync(Guid? currentUserId, ArenaSubmitRequestDto request)
    {
        string playerName = request.PlayerName?.Trim() ?? string.Empty;
        TnttBranch? playerBranch = request.Branch;

        if (currentUserId.HasValue)
        {
            var user = await _context.Users.FindAsync(currentUserId.Value);
            if (user != null)
            {
                if (string.IsNullOrWhiteSpace(playerName))
                {
                    playerName = string.IsNullOrWhiteSpace(user.SaintName)
                        ? user.FullName
                        : $"{user.SaintName} {user.FullName}";
                }
                playerBranch ??= user.Branch;
            }
        }

        if (string.IsNullOrWhiteSpace(playerName))
        {
            playerName = "Luce Tí Hon";
        }

        var record = new ArenaRecord
        {
            Id = Guid.NewGuid(),
            UserId = currentUserId,
            PlayerName = playerName,
            Branch = playerBranch,
            Score = request.Score,
            CorrectCount = request.CorrectCount,
            TotalQuestions = request.TotalQuestions,
            PlayedAt = DateTime.UtcNow
        };

        await _context.ArenaRecords.AddAsync(record);
        await _context.SaveChangesAsync();

        return new ArenaRecordDto
        {
            Id = record.Id,
            PlayerName = record.PlayerName,
            Branch = record.Branch,
            Score = record.Score,
            CorrectCount = record.CorrectCount,
            TotalQuestions = record.TotalQuestions,
            PlayedAt = record.PlayedAt,
            IsCurrentUser = true
        };
    }

    public async Task<List<ArenaRecordDto>> GetLeaderboardAsync(TnttBranch? branch, int top = 10, Guid? currentUserId = null)
    {
        var query = _context.ArenaRecords.AsQueryable();

        if (branch.HasValue)
        {
            query = query.Where(r => r.Branch == null || r.Branch == branch.Value);
        }

        var topRecords = await query
            .OrderByDescending(r => r.Score)
            .ThenBy(r => r.PlayedAt)
            .Take(top)
            .ToListAsync();

        return topRecords.Select(r => new ArenaRecordDto
        {
            Id = r.Id,
            PlayerName = r.PlayerName,
            Branch = r.Branch,
            Score = r.Score,
            CorrectCount = r.CorrectCount,
            TotalQuestions = r.TotalQuestions,
            PlayedAt = r.PlayedAt,
            IsCurrentUser = currentUserId.HasValue && r.UserId == currentUserId.Value
        }).ToList();
    }
}
