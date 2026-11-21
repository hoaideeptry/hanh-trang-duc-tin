using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Game;

namespace HanhTrangDucTin.Services.Interfaces;

public interface IGameService
{
    Task<List<JourneyDto>> GetJourneysAsync(Guid? currentUserId);
    Task<List<StageQuestionDto>> GetStageQuestionsAsync(Guid stageId, TnttBranch? branch);
    Task<CheckAnswerResponseDto> CheckAnswerAsync(CheckAnswerRequestDto request);
    Task<CompleteStageResponseDto> CompleteStageAsync(Guid stageId, Guid? currentUserId, CompleteStageRequestDto request);
}
