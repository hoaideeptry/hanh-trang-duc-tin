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

    /// <summary>
    /// Tạo mới một Bài học Giáo lý thuộc Khối lớp
    /// </summary>
    [HttpPost("lessons")]
    [ProducesResponseType(typeof(MetadataLessonDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> CreateLesson([FromBody] CreateOrUpdateLessonDto dto)
    {
        try
        {
            var lesson = await _adminService.CreateLessonAsync(dto);
            return Ok(lesson);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Cập nhật thông tin Bài học Giáo lý
    /// </summary>
    [HttpPut("lessons/{id:guid}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateLesson(Guid id, [FromBody] CreateOrUpdateLessonDto dto)
    {
        var success = await _adminService.UpdateLessonAsync(id, dto);
        if (!success) return NotFound(new { message = "Không tìm thấy bài học cần cập nhật." });
        return Ok(new { message = "Cập nhật bài học thành công!" });
    }

    /// <summary>
    /// Xóa Bài học Giáo lý (chỉ Admin)
    /// </summary>
    [HttpDelete("lessons/{id:guid}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteLesson(Guid id)
    {
        var success = await _adminService.DeleteLessonAsync(id);
        if (!success) return NotFound(new { message = "Không tìm thấy bài học cần xóa." });
        return NoContent();
    }

    /// <summary>
    /// Tải file Excel mẫu (.xlsx) để nhập danh sách bài học hàng loạt
    /// </summary>
    [HttpGet("lessons/template")]
    [Produces("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")]
    public IActionResult DownloadLessonExcelTemplate()
    {
        var fileBytes = _adminService.GenerateLessonExcelTemplate();
        return File(
            fileBytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "HanhTrangDucTin_MauNhapBaiHoc.xlsx");
    }

    /// <summary>
    /// Upload file Excel (.xlsx) để import hàng loạt bài học vào Khối lớp được chọn
    /// </summary>
    [HttpPost("lessons/import")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(ExcelImportResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ImportLessonsFromExcel([FromQuery] Guid gradeId, IFormFile file)
    {
        try
        {
            var result = await _adminService.ImportLessonsFromExcelAsync(gradeId, file);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Tạo tài khoản mới và phân quyền (Chỉ dành riêng cho Admin)
    /// </summary>
    [HttpPost("users")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateUser(
        [FromBody] AdminCreateUserDto dto,
        [FromServices] HanhTrangDucTin.Data.Context.AppDbContext context)
    {
        var username = dto.Username.Trim();
        if (string.IsNullOrWhiteSpace(username) || username.Length < 3)
        {
            return BadRequest(new { message = "Tên đăng nhập phải có ít nhất 3 ký tự." });
        }
        if (string.IsNullOrWhiteSpace(dto.Password) || dto.Password.Length < 6)
        {
            return BadRequest(new { message = "Mật khẩu phải có ít nhất 6 ký tự." });
        }
        if (string.IsNullOrWhiteSpace(dto.FullName))
        {
            return BadRequest(new { message = "Họ và tên không được để trống." });
        }

        var exists = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.AnyAsync(
            context.Users, u => u.Username.ToLower() == username.ToLower());
        if (exists)
        {
            return BadRequest(new { message = "Tên đăng nhập này đã tồn tại." });
        }

        var user = new HanhTrangDucTin.Data.Entities.User
        {
            Id = Guid.NewGuid(),
            Username = username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            SaintName = dto.SaintName?.Trim() ?? string.Empty,
            FullName = dto.FullName.Trim(),
            Role = dto.Role,
            Branch = dto.Branch ?? HanhTrangDucTin.Data.Enums.TnttBranch.ThieuNhi,
            CreatedAt = DateTime.UtcNow
        };

        await context.Users.AddAsync(user);
        await context.SaveChangesAsync();

        return Created(string.Empty, new
        {
            id = user.Id,
            username = user.Username,
            saintName = user.SaintName,
            fullName = user.FullName,
            role = user.Role,
            branch = user.Branch,
            message = "Tạo tài khoản mới thành công!"
        });
    }

    /// <summary>
    /// Lấy thống kê Dashboard tổng quan hoạt động trong tuần (Admin & GLV)
    /// </summary>
    [HttpGet("dashboard")]
    [ProducesResponseType(typeof(AdminDashboardDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetDashboard(
        [FromServices] HanhTrangDucTin.Data.Context.AppDbContext context)
    {
        var weekAgo = DateTime.UtcNow.AddDays(-7);

        var totalStudents = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(
            context.Users, u => u.Role == HanhTrangDucTin.Data.Enums.UserRole.ThieuNhi);
        var totalGlv = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(
            context.Users, u => u.Role == HanhTrangDucTin.Data.Enums.UserRole.GLV || u.Role == HanhTrangDucTin.Data.Enums.UserRole.Admin);

        var activeStudentIdsFromQuiz = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
            System.Linq.Queryable.Distinct(
                System.Linq.Queryable.Select(
                    System.Linq.Queryable.Where(context.QuizParticipantResults, r => r.CompletedAt >= weekAgo && r.UserId != null),
                    r => r.UserId!.Value)));
        var activeStudentIdsFromProgress = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
            System.Linq.Queryable.Distinct(
                System.Linq.Queryable.Select(
                    System.Linq.Queryable.Where(context.UserStageProgresses, p => p.UpdatedAt >= weekAgo),
                    p => p.UserId)));
        var activeStudentsThisWeek = activeStudentIdsFromQuiz.Union(activeStudentIdsFromProgress).Count();

        var activeGlvIdsFromQuiz = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
            System.Linq.Queryable.Distinct(
                System.Linq.Queryable.Select(
                    System.Linq.Queryable.Where(context.QuizSessions, s => s.CreatedAt >= weekAgo && s.CreatedByUserId != null),
                    s => s.CreatedByUserId!.Value)));
        var activeGlvIdsFromQuestions = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
            System.Linq.Queryable.Distinct(
                System.Linq.Queryable.Select(
                    System.Linq.Queryable.Where(context.Questions, q => q.CreatedAt >= weekAgo && q.CreatedByUserId != null),
                    q => q.CreatedByUserId!.Value)));
        var activeGlvThisWeek = activeGlvIdsFromQuiz.Union(activeGlvIdsFromQuestions).Count();

        var totalQuestions = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(context.Questions);
        var activeQuestions = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(context.Questions, q => q.IsActive);
        var totalQuizSessions = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(context.QuizSessions);
        var quizPlaysThisWeek = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(context.QuizParticipantResults, r => r.CompletedAt >= weekAgo);
        var arenaPlaysThisWeek = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.CountAsync(context.ArenaRecords, a => a.PlayedAt >= weekAgo);

        var recentSessions = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
            System.Linq.Queryable.Take(
                System.Linq.Queryable.OrderByDescending(context.QuizSessions, s => s.CreatedAt), 5));

        var recentActivities = recentSessions.Select(s => new DashboardActivityDto
        {
            Title = $"Phòng Quiz: {s.Title}",
            Subtitle = $"Mã phòng: {s.RoomCode} • {(s.ShowAnswerImmediately ? "Ôn tập" : "Kiểm tra")}",
            Type = "quiz",
            Timestamp = s.CreatedAt
        }).ToList();

        return Ok(new AdminDashboardDto
        {
            ActiveStudentsThisWeek = activeStudentsThisWeek,
            ActiveGlvThisWeek = activeGlvThisWeek,
            TotalStudents = totalStudents,
            TotalGlv = totalGlv,
            TotalQuestions = totalQuestions,
            ActiveQuestions = activeQuestions,
            TotalQuizSessions = totalQuizSessions,
            QuizPlaysThisWeek = quizPlaysThisWeek,
            ArenaPlaysThisWeek = arenaPlaysThisWeek,
            RecentActivities = recentActivities
        });
    }

    /// <summary>
    /// Lấy danh sách tất cả tài khoản đã đăng ký (Chỉ Admin)
    /// </summary>
    [HttpGet("users")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(List<AdminUserListItemDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetUsers(
        [FromServices] HanhTrangDucTin.Data.Context.AppDbContext context)
    {
        var users = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
            System.Linq.Queryable.Select(
                System.Linq.Queryable.OrderByDescending(context.Users, u => u.CreatedAt),
                u => new AdminUserListItemDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    SaintName = u.SaintName,
                    FullName = u.FullName,
                    Role = u.Role,
                    Branch = u.Branch,
                    CreatedAt = u.CreatedAt
                }));

        return Ok(users);
    }

    /// <summary>
    /// Cập nhật quyền (Role) của một tài khoản (Chỉ Admin)
    /// </summary>
    [HttpPatch("users/{id:guid}/role")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateUserRole(
        Guid id,
        [FromBody] HanhTrangDucTin.Data.Enums.UserRole role,
        [FromServices] HanhTrangDucTin.Data.Context.AppDbContext context)
    {
        var user = await context.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Không tìm thấy tài khoản." });

        user.Role = role;
        await context.SaveChangesAsync();
        return Ok(new { success = true, role });
    }

    /// <summary>
    /// Xóa tài khoản (Chỉ Admin, không cho phép tự xóa chính mình)
    /// </summary>
    [HttpDelete("users/{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteUser(
        Guid id,
        [FromServices] HanhTrangDucTin.Data.Context.AppDbContext context)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId.HasValue && currentUserId.Value == id)
        {
            return BadRequest(new { message = "Không thể tự xóa tài khoản đang đăng nhập." });
        }

        var user = await context.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Không tìm thấy tài khoản." });

        context.Users.Remove(user);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
