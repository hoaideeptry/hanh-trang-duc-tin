using HanhTrangDucTin.Api.Extensions;
using HanhTrangDucTin.Services.DTOs.Game;
using HanhTrangDucTin.Services.DTOs.Quiz;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HanhTrangDucTin.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class QuizController : ControllerBase
{
    private readonly IQuizService _quizService;

    public QuizController(IQuizService quizService)
    {
        _quizService = quizService;
    }

    /// <summary>
    /// Đếm số câu hỏi đang bật (IsActive) phù hợp với bộ lọc Quiz tiết học
    /// </summary>
    [HttpPost("count-available")]
    [Authorize(Roles = "Admin,GLV")]
    [ProducesResponseType(typeof(QuizAvailableCountResponseDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> CountAvailable([FromBody] QuizFilterRequestDto filter)
    {
        var count = await _quizService.CountAvailableQuestionsAsync(filter);
        return Ok(new QuizAvailableCountResponseDto { AvailableCount = count });
    }

    /// <summary>
    /// Tạo phiên Quiz tiết học (sinh mã phòng 6 số & link chia sẻ cho thiếu nhi)
    /// </summary>
    [HttpPost("sessions")]
    [Authorize(Roles = "Admin,GLV")]
    [ProducesResponseType(typeof(CreateQuizSessionResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateSession([FromBody] CreateQuizSessionRequestDto request)
    {
        try
        {
            var userId = User.GetUserId();
            var result = await _quizService.CreateQuizSessionAsync(request, userId);
            return CreatedAtAction(nameof(GetSession), new { roomCode = result.RoomCode }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Lấy thông tin và danh sách câu hỏi của một phòng Quiz bằng mã phòng (cho thiếu nhi vào chơi)
    /// </summary>
    [HttpGet("sessions/{roomCode}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(QuizSessionDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSession(string roomCode)
    {
        try
        {
            var result = await _quizService.GetQuizSessionByCodeAsync(roomCode);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Kiểm tra đáp án câu hỏi trong Quiz tiết học
    /// </summary>
    [HttpPost("check-answer")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(CheckAnswerResponseDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> CheckAnswer([FromBody] CheckAnswerRequestDto request)
    {
        try
        {
            var result = await _quizService.CheckAnswerAsync(request);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Nộp kết quả Quiz tiết học và nhận bảng xếp hạng phòng
    /// </summary>
    [HttpPost("sessions/{roomCode}/submit")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(List<QuizParticipantResultDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> SubmitResult(string roomCode, [FromBody] SubmitQuizResultRequestDto request)
    {
        try
        {
            var userId = User.GetUserId();
            var result = await _quizService.SubmitResultAsync(roomCode, request, userId);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Xem bảng xếp hạng của một phòng Quiz tiết học
    /// </summary>
    [HttpGet("sessions/{roomCode}/leaderboard")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(List<QuizParticipantResultDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetLeaderboard(string roomCode)
    {
        var result = await _quizService.GetLeaderboardAsync(roomCode);
        return Ok(result);
    }

    /// <summary>
    /// Lấy danh sách tất cả các phòng Quiz đã tạo (dành cho Admin / GLV)
    /// </summary>
    [HttpGet("sessions")]
    [Authorize(Roles = "Admin,GLV")]
    [ProducesResponseType(typeof(List<QuizSessionSummaryDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllSessions()
    {
        var result = await _quizService.GetAllSessionsAsync();
        return Ok(result);
    }

    /// <summary>
    /// Khóa hoặc mở lại phòng Quiz khi hết thời gian làm bài (dành cho Admin / GLV)
    /// </summary>
    [HttpPatch("sessions/{id:guid}/toggle-active")]
    [Authorize(Roles = "Admin,GLV")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ToggleSessionActive(Guid id, [FromBody] bool isActive)
    {
        var success = await _quizService.ToggleSessionActiveAsync(id, isActive);
        if (!success) return NotFound(new { message = "Không tìm thấy phòng Quiz." });
        return Ok(new { success = true, isActive });
    }

    /// <summary>
    /// Xóa một phòng Quiz (dành cho Admin / GLV)
    /// </summary>
    [HttpDelete("sessions/{id:guid}")]
    [Authorize(Roles = "Admin,GLV")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteSession(Guid id)
    {
        var success = await _quizService.DeleteSessionAsync(id);
        if (!success) return NotFound(new { message = "Không tìm thấy phòng Quiz." });
        return NoContent();
    }
}
