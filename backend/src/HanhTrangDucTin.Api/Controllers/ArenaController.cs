using HanhTrangDucTin.Api.Extensions;
using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Arena;
using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace HanhTrangDucTin.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ArenaController : ControllerBase
{
    private readonly IArenaService _arenaService;

    public ArenaController(IArenaService arenaService)
    {
        _arenaService = arenaService;
    }

    /// <summary>
    /// Lấy ngẫu nhiên các câu hỏi cho vòng Đấu trường trắc nghiệm tính giờ (mặc định 10 câu)
    /// </summary>
    [HttpGet("questions")]
    [ProducesResponseType(typeof(List<ArenaQuestionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetArenaQuestions([FromQuery] TnttBranch? branch, [FromQuery] int count = 10)
    {
        var questions = await _arenaService.GetArenaQuestionsAsync(branch, Math.Clamp(count, 1, 50));
        return Ok(questions);
    }

    /// <summary>
    /// Kiểm tra đáp án câu hỏi Đấu trường (trả về Đúng/Sai, lời giải thích và đáp án đúng)
    /// </summary>
    [HttpPost("check-answer")]
    [ProducesResponseType(typeof(CheckAnswerResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CheckAnswer([FromBody] CheckAnswerRequestDto request)
    {
        try
        {
            var result = await _arenaService.CheckAnswerAsync(request);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Gửi điểm và kết quả hoàn thành Đấu trường (hỗ trợ cả Khách nhập tên và User đã đăng nhập)
    /// </summary>
    [HttpPost("submit")]
    [ProducesResponseType(typeof(ArenaRecordDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> SubmitScore([FromBody] ArenaSubmitRequestDto request)
    {
        var currentUserId = User.GetUserId();
        var record = await _arenaService.SubmitArenaRecordAsync(currentUserId, request);
        return Ok(record);
    }

    /// <summary>
    /// Lấy Bảng xếp hạng Top 10 Đấu trường theo Ngành
    /// </summary>
    [HttpGet("leaderboard")]
    [ProducesResponseType(typeof(List<ArenaRecordDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetLeaderboard([FromQuery] TnttBranch? branch, [FromQuery] int top = 10)
    {
        var currentUserId = User.GetUserId();
        var leaderboard = await _arenaService.GetLeaderboardAsync(branch, Math.Clamp(top, 1, 50), currentUserId);
        return Ok(leaderboard);
    }
}
