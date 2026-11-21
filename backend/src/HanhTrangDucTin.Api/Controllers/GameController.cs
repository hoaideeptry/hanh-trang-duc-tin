using HanhTrangDucTin.Api.Extensions;
using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace HanhTrangDucTin.Api.Controllers;

[ApiController]
[Route("api")]
public class GameController : ControllerBase
{
    private readonly IGameService _gameService;

    public GameController(IGameService gameService)
    {
        _gameService = gameService;
    }

    /// <summary>
    /// Lấy danh sách hành trình học Lời Chúa kèm các chặng và tiến độ (hỗ trợ cả Khách & Đăng nhập)
    /// </summary>
    [HttpGet("journeys")]
    [ProducesResponseType(typeof(List<JourneyDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetJourneys()
    {
        var currentUserId = User.GetUserId();
        var journeys = await _gameService.GetJourneysAsync(currentUserId);
        return Ok(journeys);
    }

    /// <summary>
    /// Lấy danh sách câu hỏi trắc nghiệm của một chặng (tự động xáo trộn đáp án nếu cho phép, không lộ đáp án đúng)
    /// </summary>
    [HttpGet("stages/{stageId:guid}/questions")]
    [ProducesResponseType(typeof(List<StageQuestionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetStageQuestions(Guid stageId, [FromQuery] TnttBranch? branch)
    {
        var questions = await _gameService.GetStageQuestionsAsync(stageId, branch);
        return Ok(questions);
    }

    /// <summary>
    /// Kiểm tra đáp án khi người chơi chọn một lựa chọn (trả về kết quả Đúng/Sai, lời giải thích và gợi ý Sống Lời Chúa)
    /// </summary>
    [HttpPost("stages/{stageId:guid}/check-answer")]
    [ProducesResponseType(typeof(CheckAnswerResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CheckAnswer(Guid stageId, [FromBody] CheckAnswerRequestDto request)
    {
        try
        {
            var result = await _gameService.CheckAnswerAsync(request);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Hoàn thành chặng chơi: lưu tiến độ, cập nhật điểm cao nhất và ngọc thưởng (hỗ trợ cả Khách và Đã đăng nhập)
    /// </summary>
    [HttpPost("stages/{stageId:guid}/complete")]
    [ProducesResponseType(typeof(CompleteStageResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CompleteStage(Guid stageId, [FromBody] CompleteStageRequestDto request)
    {
        try
        {
            var currentUserId = User.GetUserId();
            var result = await _gameService.CompleteStageAsync(stageId, currentUserId, request);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}
