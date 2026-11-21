using HanhTrangDucTin.Api.Extensions;
using HanhTrangDucTin.Services.DTOs.Admin;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HanhTrangDucTin.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,GLV")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService)
    {
        _adminService = adminService;
    }

    /// <summary>
    /// Lấy danh mục siêu dữ liệu (Metadata) gồm Hành trình, Chặng, Khối lớp, Bài học và các Enum để làm dropdown
    /// </summary>
    [HttpGet("metadata")]
    [ProducesResponseType(typeof(AdminMetadataDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMetadata()
    {
        var result = await _adminService.GetMetadataAsync();
        return Ok(result);
    }

    /// <summary>
    /// Danh sách câu hỏi có phân trang, tìm kiếm theo từ khóa và bộ lọc nhiều tiêu chí
    /// </summary>
    [HttpGet("questions")]
    [ProducesResponseType(typeof(PagedResultDto<AdminQuestionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetQuestions([FromQuery] AdminQuestionFilterDto filter)
    {
        var result = await _adminService.GetQuestionsPagedAsync(filter);
        return Ok(result);
    }

    /// <summary>
    /// Lấy chi tiết một câu hỏi theo ID
    /// </summary>
    [HttpGet("questions/{id:guid}")]
    [ProducesResponseType(typeof(AdminQuestionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetQuestionById(Guid id)
    {
        try
        {
            var result = await _adminService.GetQuestionByIdAsync(id);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Tạo mới một câu hỏi kèm danh sách đáp án
    /// </summary>
    [HttpPost("questions")]
    [ProducesResponseType(typeof(AdminQuestionDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateQuestion([FromBody] CreateOrUpdateQuestionDto dto)
    {
        var userId = User.GetUserId() ?? Guid.Empty;
        var result = await _adminService.CreateQuestionAsync(dto, userId);
        return CreatedAtAction(nameof(GetQuestionById), new { id = result.Id }, result);
    }

    /// <summary>
    /// Cập nhật câu hỏi và danh sách đáp án
    /// </summary>
    [HttpPut("questions/{id:guid}")]
    [ProducesResponseType(typeof(AdminQuestionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateQuestion(Guid id, [FromBody] CreateOrUpdateQuestionDto dto)
    {
        try
        {
            var result = await _adminService.UpdateQuestionAsync(id, dto);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Xóa một câu hỏi
    /// </summary>
    [HttpDelete("questions/{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteQuestion(Guid id)
    {
        var success = await _adminService.DeleteQuestionAsync(id);
        if (!success)
        {
            return NotFound(new { message = "Không tìm thấy câu hỏi để xóa." });
        }
        return NoContent();
    }

    /// <summary>
    /// Bật/tắt nhanh tùy chọn xáo trộn đáp án (AllowShuffleOptions) cho câu hỏi
    /// </summary>
    [HttpPatch("questions/{id:guid}/toggle-shuffle")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ToggleShuffleOptions(Guid id, [FromBody] bool allowShuffle)
    {
        var success = await _adminService.ToggleShuffleOptionsAsync(id, allowShuffle);
        if (!success)
        {
            return NotFound(new { message = "Không tìm thấy câu hỏi để cập nhật." });
        }
        return Ok(new { success = true, allowShuffle });
    }

    /// <summary>
    /// Bật/tắt trạng thái hiển thị (IsActive) cho câu hỏi
    /// </summary>
    [HttpPatch("questions/{id:guid}/toggle-active")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ToggleActive(Guid id, [FromBody] bool isActive)
    {
        var success = await _adminService.ToggleActiveAsync(id, isActive);
        if (!success)
        {
            return NotFound(new { message = "Không tìm thấy câu hỏi để cập nhật." });
        }
        return Ok(new { success = true, isActive });
    }

    /// <summary>
    /// Tải về file Excel mẫu (.xlsx) để soạn câu hỏi hàng loạt
    /// </summary>
    [HttpGet("questions/template")]
    [Produces("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")]
    public IActionResult DownloadExcelTemplate()
    {
        var fileBytes = _adminService.GenerateQuestionExcelTemplate();
        var fileName = "HanhTrangDucTin_MauNhapCauHoi.xlsx";
        return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }

    /// <summary>
    /// Upload file Excel (.xlsx) để import hàng loạt câu hỏi vào SQL Server
    /// </summary>
    [HttpPost("questions/import")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(ExcelImportResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ImportQuestionsFromExcel(IFormFile file)
    {
        try
        {
            var userId = User.GetUserId() ?? Guid.Empty;
            var result = await _adminService.ImportQuestionsFromExcelAsync(file, userId);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // --- Quản lý Hành trình (Journeys) ---

    /// <summary>
    /// Tạo mới một Hành trình học Lời Chúa
    /// </summary>
    [HttpPost("journeys")]
    [ProducesResponseType(typeof(Guid), StatusCodes.Status200OK)]
    public async Task<IActionResult> CreateJourney([FromBody] CreateOrUpdateJourneyDto dto)
    {
        var id = await _adminService.CreateJourneyAsync(dto);
        return Ok(new { id, message = "Tạo hành trình thành công!" });
    }

    /// <summary>
    /// Cập nhật thông tin Hành trình
    /// </summary>
    [HttpPut("journeys/{id:guid}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateJourney(Guid id, [FromBody] CreateOrUpdateJourneyDto dto)
    {
        var success = await _adminService.UpdateJourneyAsync(id, dto);
        if (!success) return NotFound(new { message = "Không tìm thấy hành trình cần cập nhật." });
        return Ok(new { message = "Cập nhật hành trình thành công!" });
    }

    /// <summary>
    /// Xóa Hành trình (chỉ dành riêng cho quyền Admin)
    /// </summary>
    [HttpDelete("journeys/{id:guid}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteJourney(Guid id)
    {
        var success = await _adminService.DeleteJourneyAsync(id);
        if (!success) return NotFound(new { message = "Không tìm thấy hành trình cần xóa." });
        return NoContent();
    }

    // --- Quản lý Chặng (Stages) ---

    /// <summary>
    /// Tạo mới một Chặng trong Hành trình
    /// </summary>
    [HttpPost("stages")]
    [ProducesResponseType(typeof(Guid), StatusCodes.Status200OK)]
    public async Task<IActionResult> CreateStage([FromBody] CreateOrUpdateStageDto dto)
    {
        var id = await _adminService.CreateStageAsync(dto);
        return Ok(new { id, message = "Tạo chặng thành công!" });
    }

    /// <summary>
    /// Cập nhật thông tin Chặng
    /// </summary>
    [HttpPut("stages/{id:guid}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateStage(Guid id, [FromBody] CreateOrUpdateStageDto dto)
    {
        var success = await _adminService.UpdateStageAsync(id, dto);
        if (!success) return NotFound(new { message = "Không tìm thấy chặng cần cập nhật." });
        return Ok(new { message = "Cập nhật chặng thành công!" });
    }

    /// <summary>
    /// Xóa Chặng (chỉ dành riêng cho quyền Admin)
    /// </summary>
    [HttpDelete("stages/{id:guid}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteStage(Guid id)
    {
        var success = await _adminService.DeleteStageAsync(id);
        if (!success) return NotFound(new { message = "Không tìm thấy chặng cần xóa." });
        return NoContent();
    }
}
