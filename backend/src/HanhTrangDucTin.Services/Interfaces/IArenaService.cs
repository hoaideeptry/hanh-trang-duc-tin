using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Arena;
using HanhTrangDucTin.Services.DTOs.Game;

namespace HanhTrangDucTin.Services.Interfaces;

public interface IArenaService
{
    Task<List<ArenaQuestionDto>> GetArenaQuestionsAsync(TnttBranch? branch, int count = 10);
    Task<CheckAnswerResponseDto> CheckAnswerAsync(CheckAnswerRequestDto request);
    Task<ArenaRecordDto> SubmitArenaRecordAsync(Guid? currentUserId, ArenaSubmitRequestDto request);
    Task<List<ArenaRecordDto>> GetLeaderboardAsync(TnttBranch? branch, int top = 10, Guid? currentUserId = null);
}
