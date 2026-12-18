using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.DTOs.Quiz;

namespace HanhTrangDucTin.Services.Interfaces;

public interface IQuizService
{
    Task<int> CountAvailableQuestionsAsync(QuizFilterRequestDto filter);
    Task<CreateQuizSessionResponseDto> CreateQuizSessionAsync(CreateQuizSessionRequestDto request, Guid? createdByUserId);
    Task<QuizSessionDetailDto> GetQuizSessionByCodeAsync(string roomCode);
    Task<CheckAnswerResponseDto> CheckAnswerAsync(CheckAnswerRequestDto request);
    Task<List<QuizParticipantResultDto>> SubmitResultAsync(string roomCode, SubmitQuizResultRequestDto request, Guid? userId);
    Task<List<QuizParticipantResultDto>> GetLeaderboardAsync(string roomCode);
    Task<List<QuizSessionSummaryDto>> GetAllSessionsAsync();
    Task<bool> ToggleSessionActiveAsync(Guid id, bool isActive);
    Task<bool> DeleteSessionAsync(Guid id);
}
