using ClosedXML.Excel;
using HanhTrangDucTin.Data.Context;
using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Admin;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Services.Implementations;

public class AdminService : IAdminService
{
    private readonly AppDbContext _context;

    public AdminService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AdminMetadataDto> GetMetadataAsync()
    {
        var journeys = await _context.Journeys
            .OrderBy(j => j.OrderIndex)
            .Select(j => new MetadataJourneyDto
            {
                Id = j.Id,
                Title = j.Title,
                OrderIndex = j.OrderIndex,
                Stages = j.Stages.OrderBy(s => s.OrderIndex).Select(s => new MetadataStageDto
                {
                    Id = s.Id,
                    OrderIndex = s.OrderIndex,
                    Title = s.Title,
                    BibleRef = s.BibleRef
                }).ToList()
            })
            .ToListAsync();

        var grades = await _context.Grades
            .OrderBy(g => g.OrderIndex)
            .Select(g => new MetadataGradeDto
            {
                Id = g.Id,
                Name = g.Name,
                OrderIndex = g.OrderIndex,
                Lessons = g.Lessons.OrderBy(l => l.LessonNumber).Select(l => new MetadataLessonDto
                {
                    Id = l.Id,
                    LessonNumber = l.LessonNumber,
                    Title = l.Title
                }).ToList()
            })
            .ToListAsync();

        var branches = new List<EnumItemDto>
        {
            new() { Name = "AuNhi", Value = "AuNhi", Description = "Khối Xưng Tội (6-9 tuổi)" },
            new() { Name = "ThieuNhi", Value = "ThieuNhi", Description = "Khối Thêm Sức (10-12 tuổi)" },
            new() { Name = "NghiaSi", Value = "NghiaSi", Description = "Khối Sống Đạo (13-15 tuổi)" },
            new() { Name = "HiepSi", Value = "HiepSi", Description = "Khối Vào Đời (16-18 tuổi)" }
        };

        var difficulties = new List<EnumItemDto>
        {
            new() { Name = "Easy", Value = "Easy", Description = "Dễ (Khởi động)" },
            new() { Name = "Medium", Value = "Medium", Description = "Trung bình (Thử thách)" },
            new() { Name = "Hard", Value = "Hard", Description = "Khó (Chuyên sâu)" }
        };

        var questionTypes = new List<EnumItemDto>
        {
            new() { Name = "MultipleChoice", Value = "MultipleChoice", Description = "Trắc nghiệm 4 lựa chọn" },
            new() { Name = "TrueFalse", Value = "TrueFalse", Description = "Đúng / Sai" },
            new() { Name = "FillInBlank", Value = "FillInBlank", Description = "Điền từ vào chỗ trống" },
            new() { Name = "Essay", Value = "Essay", Description = "Tự luận / Chia sẻ" }
        };

        return new AdminMetadataDto
        {
            Journeys = journeys,
            Grades = grades,
            Branches = branches,
            Difficulties = difficulties,
            QuestionTypes = questionTypes
        };
    }

    public async Task<PagedResultDto<AdminQuestionDto>> GetQuestionsPagedAsync(AdminQuestionFilterDto filter)
    {
        var query = _context.Questions
            .Include(q => q.Stage).ThenInclude(s => s!.Journey)
            .Include(q => q.Lesson).ThenInclude(l => l!.Grade)
            .Include(q => q.CreatedByUser)
            .Include(q => q.Options)
            .AsQueryable();

        // 1. Filter theo từ khóa
        if (!string.IsNullOrWhiteSpace(filter.Keyword))
        {
            var kw = filter.Keyword.Trim().ToLower();
            query = query.Where(q => q.Content.ToLower().Contains(kw) ||
                                     q.BibleCitation.ToLower().Contains(kw) ||
                                     q.Explanation.ToLower().Contains(kw));
        }

        // 2. Filter theo Hành trình & Chặng
        if (filter.StageId.HasValue)
        {
            query = query.Where(q => q.StageId == filter.StageId.Value);
        }
        else if (filter.JourneyId.HasValue)
        {
            query = query.Where(q => q.Stage != null && q.Stage.JourneyId == filter.JourneyId.Value);
        }

        // 3. Filter theo Khối & Bài giáo lý
        if (filter.LessonId.HasValue)
        {
            query = query.Where(q => q.LessonId == filter.LessonId.Value);
        }
        else if (filter.GradeId.HasValue)
        {
            query = query.Where(q => q.Lesson != null && q.Lesson.GradeId == filter.GradeId.Value);
        }

        // 4. Filter theo Ngành & Độ khó
        if (filter.Branch.HasValue)
        {
            query = query.Where(q => q.Branch == filter.Branch.Value);
        }

        if (filter.Difficulty.HasValue)
        {
            query = query.Where(q => q.Difficulty == filter.Difficulty.Value);
        }

        // 5. Filter theo trạng thái hoạt động (IsActive)
        if (filter.IsActive.HasValue)
        {
            query = query.Where(q => q.IsActive == filter.IsActive.Value);
        }

        var totalCount = await query.CountAsync();

        var page = Math.Max(1, filter.Page);
        var pageSize = Math.Clamp(filter.PageSize, 1, 100);

        var items = await query
            .OrderByDescending(q => q.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(q => new AdminQuestionDto
            {
                Id = q.Id,
                Content = q.Content,
                QuestionType = q.QuestionType,
                Difficulty = q.Difficulty,
                Branch = q.Branch,
                AllowShuffleOptions = q.AllowShuffleOptions,
                IsActive = q.IsActive,
                Explanation = q.Explanation,
                BibleCitation = q.BibleCitation,
                LivingWordTip = q.LivingWordTip,
                StageId = q.StageId,
                StageTitle = q.Stage != null ? q.Stage.Title : null,
                JourneyId = q.Stage != null ? q.Stage.JourneyId : null,
                JourneyTitle = q.Stage != null ? q.Stage.Journey.Title : null,
                LessonId = q.LessonId,
                LessonTitle = q.Lesson != null ? q.Lesson.Title : null,
                GradeId = q.Lesson != null ? q.Lesson.GradeId : null,
                GradeName = q.Lesson != null ? q.Lesson.Grade.Name : null,
                CreatedAt = q.CreatedAt,
                CreatedByName = q.CreatedByUser != null ? q.CreatedByUser.FullName : null,
                Options = q.Options.Select(o => new AdminQuestionOptionDto
                {
                    Id = o.Id,
                    OptionText = o.OptionText,
                    IsCorrect = o.IsCorrect
                }).ToList()
            })
            .ToListAsync();

        return new PagedResultDto<AdminQuestionDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<AdminQuestionDto> GetQuestionByIdAsync(Guid id)
    {
        var q = await _context.Questions
            .Include(q => q.Stage).ThenInclude(s => s!.Journey)
            .Include(q => q.Lesson).ThenInclude(l => l!.Grade)
            .Include(q => q.CreatedByUser)
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == id);

        if (q == null)
        {
            throw new KeyNotFoundException("Không tìm thấy câu hỏi yêu cầu.");
        }

        return new AdminQuestionDto
        {
            Id = q.Id,
            Content = q.Content,
            QuestionType = q.QuestionType,
            Difficulty = q.Difficulty,
            Branch = q.Branch,
            AllowShuffleOptions = q.AllowShuffleOptions,
            IsActive = q.IsActive,
            Explanation = q.Explanation,
            BibleCitation = q.BibleCitation,
            LivingWordTip = q.LivingWordTip,
            StageId = q.StageId,
            StageTitle = q.Stage?.Title,
            JourneyId = q.Stage?.JourneyId,
            JourneyTitle = q.Stage?.Journey.Title,
            LessonId = q.LessonId,
            LessonTitle = q.Lesson?.Title,
            GradeId = q.Lesson?.GradeId,
            GradeName = q.Lesson?.Grade.Name,
            CreatedAt = q.CreatedAt,
            CreatedByName = q.CreatedByUser?.FullName,
            Options = q.Options.Select(o => new AdminQuestionOptionDto
            {
                Id = o.Id,
                OptionText = o.OptionText,
                IsCorrect = o.IsCorrect
            }).ToList()
        };
    }

    public async Task<AdminQuestionDto> CreateQuestionAsync(CreateOrUpdateQuestionDto dto, Guid createdByUserId)
    {
        var question = new Question
        {
            Id = Guid.NewGuid(),
            Content = dto.Content.Trim(),
            QuestionType = dto.QuestionType,
            Difficulty = dto.Difficulty,
            Branch = dto.Branch,
            AllowShuffleOptions = dto.AllowShuffleOptions,
            IsActive = dto.IsActive,
            Explanation = dto.Explanation.Trim(),
            BibleCitation = dto.BibleCitation.Trim(),
            LivingWordTip = dto.LivingWordTip.Trim(),
            StageId = dto.StageId,
            LessonId = dto.LessonId,
            CreatedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow
        };

        foreach (var opt in dto.Options)
        {
            question.Options.Add(new QuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = question.Id,
                OptionText = opt.OptionText.Trim(),
                IsCorrect = opt.IsCorrect
            });
        }

        await _context.Questions.AddAsync(question);
        await _context.SaveChangesAsync();

        return await GetQuestionByIdAsync(question.Id);
    }

    public async Task<AdminQuestionDto> UpdateQuestionAsync(Guid id, CreateOrUpdateQuestionDto dto)
    {
        var question = await _context.Questions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == id);

        if (question == null)
        {
            throw new KeyNotFoundException("Không tìm thấy câu hỏi cần cập nhật.");
        }

        question.Content = dto.Content.Trim();
        question.QuestionType = dto.QuestionType;
        question.Difficulty = dto.Difficulty;
        question.Branch = dto.Branch;
        question.AllowShuffleOptions = dto.AllowShuffleOptions;
        question.IsActive = dto.IsActive;
        question.Explanation = dto.Explanation.Trim();
        question.BibleCitation = dto.BibleCitation.Trim();
        question.LivingWordTip = dto.LivingWordTip.Trim();
        question.StageId = dto.StageId;
        question.LessonId = dto.LessonId;

        // Xóa options cũ và cập nhật options mới
        _context.QuestionOptions.RemoveRange(question.Options);

        foreach (var opt in dto.Options)
        {
            question.Options.Add(new QuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = question.Id,
                OptionText = opt.OptionText.Trim(),
                IsCorrect = opt.IsCorrect
            });
        }

        await _context.SaveChangesAsync();
        return await GetQuestionByIdAsync(question.Id);
    }

    public async Task<bool> DeleteQuestionAsync(Guid id)
    {
        var question = await _context.Questions.FindAsync(id);
        if (question == null) return false;

        _context.Questions.Remove(question);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ToggleShuffleOptionsAsync(Guid id, bool allowShuffle)
    {
        var question = await _context.Questions.FindAsync(id);
        if (question == null) return false;

        question.AllowShuffleOptions = allowShuffle;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ToggleActiveAsync(Guid id, bool isActive)
    {
        var question = await _context.Questions.FindAsync(id);
        if (question == null) return false;

        question.IsActive = isActive;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<Guid> CreateJourneyAsync(CreateOrUpdateJourneyDto dto)
    {
        var journey = new Journey
        {
            Id = Guid.NewGuid(),
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            CoverImageUrl = dto.CoverImageUrl.Trim(),
            OrderIndex = dto.OrderIndex,
            IsActive = dto.IsActive
        };

        await _context.Journeys.AddAsync(journey);
        await _context.SaveChangesAsync();
        return journey.Id;
    }

    public async Task<bool> UpdateJourneyAsync(Guid id, CreateOrUpdateJourneyDto dto)
    {
        var journey = await _context.Journeys.FindAsync(id);
        if (journey == null) return false;

        journey.Title = dto.Title.Trim();
        journey.Description = dto.Description.Trim();
        journey.CoverImageUrl = dto.CoverImageUrl.Trim();
        journey.OrderIndex = dto.OrderIndex;
        journey.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteJourneyAsync(Guid id)
    {
        var journey = await _context.Journeys.FindAsync(id);
        if (journey == null) return false;

        _context.Journeys.Remove(journey);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<Guid> CreateStageAsync(CreateOrUpdateStageDto dto)
    {
        var stage = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = dto.JourneyId,
            OrderIndex = dto.OrderIndex,
            Title = dto.Title.Trim(),
            BibleRef = dto.BibleRef.Trim(),
            IconKey = dto.IconKey.Trim(),
            ThemeColor = dto.ThemeColor.Trim()
        };

        await _context.Stages.AddAsync(stage);
        await _context.SaveChangesAsync();
        return stage.Id;
    }

    public async Task<bool> UpdateStageAsync(Guid id, CreateOrUpdateStageDto dto)
    {
        var stage = await _context.Stages.FindAsync(id);
        if (stage == null) return false;

        stage.JourneyId = dto.JourneyId;
        stage.OrderIndex = dto.OrderIndex;
        stage.Title = dto.Title.Trim();
        stage.BibleRef = dto.BibleRef.Trim();
        stage.IconKey = dto.IconKey.Trim();
        stage.ThemeColor = dto.ThemeColor.Trim();

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteStageAsync(Guid id)
    {
        var stage = await _context.Stages.FindAsync(id);
        if (stage == null) return false;

        _context.Stages.Remove(stage);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<MetadataLessonDto> CreateLessonAsync(CreateOrUpdateLessonDto dto)
    {
        var gradeExists = await _context.Grades.AnyAsync(g => g.Id == dto.GradeId);
        if (!gradeExists)
        {
            throw new KeyNotFoundException("Không tìm thấy Khối lớp được chọn.");
        }

        var lesson = new Lesson
        {
            Id = Guid.NewGuid(),
            GradeId = dto.GradeId,
            LessonNumber = dto.LessonNumber,
            Title = dto.Title.Trim(),
            SummaryContent = dto.SummaryContent?.Trim() ?? string.Empty
        };

        await _context.Lessons.AddAsync(lesson);
        await _context.SaveChangesAsync();

        return new MetadataLessonDto
        {
            Id = lesson.Id,
            LessonNumber = lesson.LessonNumber,
            Title = lesson.Title
        };
    }

    public async Task<bool> UpdateLessonAsync(Guid id, CreateOrUpdateLessonDto dto)
    {
        var lesson = await _context.Lessons.FindAsync(id);
        if (lesson == null) return false;

        lesson.GradeId = dto.GradeId;
        lesson.LessonNumber = dto.LessonNumber;
        lesson.Title = dto.Title.Trim();
        lesson.SummaryContent = dto.SummaryContent?.Trim() ?? string.Empty;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteLessonAsync(Guid id)
    {
        var lesson = await _context.Lessons.FindAsync(id);
        if (lesson == null) return false;

        _context.Lessons.Remove(lesson);
        await _context.SaveChangesAsync();
        return true;
    }

    public byte[] GenerateLessonExcelTemplate()
    {
        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("DanhSachBaiHoc");

        var headers = new[]
        {
            "STT", "Mã Bài", "Phần / Chuyên Mục", "Tên Bài / Nội Dung", "Trang Mục Lục", "Ghi Chú"
        };

        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(1, i + 1);
            cell.Value = headers[i];
            cell.Style.Font.Bold = true;
            cell.Style.Font.FontColor = XLColor.White;
            cell.Style.Fill.BackgroundColor = XLColor.FromArgb(30, 58, 138);
            cell.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
        }

        ws.Cell(2, 1).Value = 0;
        ws.Cell(2, 2).Value = "Mở đầu";
        ws.Cell(2, 3).Value = "Bài mở đầu";
        ws.Cell(2, 4).Value = "Em lớn khôn";
        ws.Cell(2, 5).Value = "7";
        ws.Cell(2, 6).Value = "Lời Chúa: 2 Pr 3,18";

        ws.Cell(3, 1).Value = 1;
        ws.Cell(3, 2).Value = "Bài 01";
        ws.Cell(3, 3).Value = "Phần thứ nhất: Tuyên xưng đức tin";
        ws.Cell(3, 4).Value = "Thiên Chúa sáng tạo và quan phòng";
        ws.Cell(3, 5).Value = "10";
        ws.Cell(3, 6).Value = "2 Mcb 7,23a";

        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        workbook.SaveAs(ms);
        return ms.ToArray();
    }

    public async Task<ExcelImportResultDto> ImportLessonsFromExcelAsync(Guid gradeId, IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            throw new ArgumentException("Vui lòng chọn một file Excel (.xlsx) hợp lệ.");
        }

        var gradeExists = await _context.Grades.AnyAsync(g => g.Id == gradeId);
        if (!gradeExists)
        {
            throw new KeyNotFoundException("Không tìm thấy Khối lớp được chọn.");
        }

        var result = new ExcelImportResultDto();
        var existingLessons = await _context.Lessons
            .Where(l => l.GradeId == gradeId)
            .ToListAsync();
        var existingByNum = existingLessons
            .GroupBy(l => l.LessonNumber)
            .ToDictionary(g => g.Key, g => g.First());

        using var stream = file.OpenReadStream();
        using var workbook = new XLWorkbook(stream);
        var worksheet = workbook.Worksheet(1);
        var usedRange = worksheet.RangeUsed();
        if (usedRange == null)
        {
            return result;
        }

        var rows = usedRange.RowsUsed().Skip(1); // Bỏ qua header
        int rowIndex = 1;

        foreach (var row in rows)
        {
            rowIndex++;
            result.TotalRows++;

            try
            {
                var sttStr = row.Cell(1).Value.ToString()?.Trim() ?? "";
                if (!int.TryParse(sttStr, out var lessonNumber))
                {
                    result.FailedCount++;
                    result.Errors.Add($"Dòng {rowIndex}: Cột 'STT' phải là số nguyên (hiện tại: '{sttStr}').");
                    continue;
                }

                var maBai = row.Cell(2).Value.ToString()?.Trim() ?? "";
                var phan = row.Cell(3).Value.ToString()?.Trim() ?? "";
                var tenBai = row.Cell(4).Value.ToString()?.Trim() ?? "";
                var trang = row.Cell(5).Value.ToString()?.Trim() ?? "";
                var ghiChu = row.Cell(6).Value.ToString()?.Trim() ?? "";

                if (string.IsNullOrWhiteSpace(tenBai))
                {
                    result.FailedCount++;
                    result.Errors.Add($"Dòng {rowIndex}: Cột 'Tên Bài / Nội Dung' không được để trống.");
                    continue;
                }

                var fullTitle = string.IsNullOrWhiteSpace(maBai) ? tenBai : $"{maBai}: {tenBai}";
                var summaryParts = new List<string>();
                if (!string.IsNullOrWhiteSpace(phan)) summaryParts.Add(phan);
                if (!string.IsNullOrWhiteSpace(trang)) summaryParts.Add($"Trang {trang}");
                if (!string.IsNullOrWhiteSpace(ghiChu)) summaryParts.Add(ghiChu);
                var summary = string.Join(" • ", summaryParts);

                if (existingByNum.TryGetValue(lessonNumber, out var existing))
                {
                    existing.Title = fullTitle;
                    existing.SummaryContent = summary;
                }
                else
                {
                    var newLesson = new Lesson
                    {
                        Id = Guid.NewGuid(),
                        GradeId = gradeId,
                        LessonNumber = lessonNumber,
                        Title = fullTitle,
                        SummaryContent = summary
                    };
                    await _context.Lessons.AddAsync(newLesson);
                    existingByNum[lessonNumber] = newLesson;
                }

                result.SuccessCount++;
            }
            catch (Exception ex)
            {
                result.FailedCount++;
                result.Errors.Add($"Dòng {rowIndex}: Lỗi xử lý ({ex.Message}).");
            }
        }

        if (result.SuccessCount > 0)
        {
            await _context.SaveChangesAsync();
        }

        return result;
    }

    public byte[] GenerateQuestionExcelTemplate()
    {
        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("CauHoiMau");

        // 1. Tạo Headers
        var headers = new[]
        {
            "StageId", "LessonId", "Branch", "QuestionType", "Difficulty",
            "AllowShuffleOptions", "Content", "OptionA", "OptionB", "OptionC", "OptionD",
            "CorrectOption", "Explanation", "BibleCitation", "LivingWordTip"
        };

        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(1, i + 1);
            cell.Value = headers[i];
            cell.Style.Font.Bold = true;
            cell.Style.Font.FontColor = XLColor.White;
            cell.Style.Fill.BackgroundColor = XLColor.FromArgb(30, 58, 138); // Màu xanh Luce (Blue 900)
            cell.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
        }

        // 2. Thêm 2 dòng dữ liệu mẫu
        // Lấy Stage đầu tiên mẫu nếu có
        var sampleStage = _context.Stages.OrderBy(s => s.OrderIndex).FirstOrDefault();
        var sampleStageId = sampleStage?.Id.ToString() ?? "";

        // Dòng ví dụ 1: AllowShuffleOptions = TRUE (Các đáp án độc lập)
        ws.Cell(2, 1).Value = sampleStageId;
        ws.Cell(2, 2).Value = ""; // LessonId
        ws.Cell(2, 3).Value = "ThieuNhi";
        ws.Cell(2, 4).Value = "MultipleChoice";
        ws.Cell(2, 5).Value = "Easy";
        ws.Cell(2, 6).Value = true;
        ws.Cell(2, 7).Value = "Trong Dụ ngôn Người Gieo Giống (Mt 13), hạt giống tượng trưng cho điều gì?";
        ws.Cell(2, 8).Value = "Lời Chúa";
        ws.Cell(2, 9).Value = "Tiền của";
        ws.Cell(2, 10).Value = "Lương thực";
        ws.Cell(2, 11).Value = "Vinh hoa phú quý";
        ws.Cell(2, 12).Value = "A";
        ws.Cell(2, 13).Value = "Chúa Giê-su giải thích hạt giống chính là Lời rao giảng Nước Trời.";
        ws.Cell(2, 14).Value = "Mt 13, 19";
        ws.Cell(2, 15).Value = "Chăm chú lắng nghe Lời Chúa trong Thánh lễ Chúa Nhật.";

        // Dòng ví dụ 2: AllowShuffleOptions = FALSE (Có đáp án "Cả A và B đều đúng" -> KHÔNG được xáo trộn)
        ws.Cell(3, 1).Value = sampleStageId;
        ws.Cell(3, 2).Value = "";
        ws.Cell(3, 3).Value = "ThieuNhi";
        ws.Cell(3, 4).Value = "MultipleChoice";
        ws.Cell(3, 5).Value = "Medium";
        ws.Cell(3, 6).Value = false;
        ws.Cell(3, 7).Value = "Đặc tính của Nước Trời được biểu lộ qua Dụ ngôn Hạt Cải và Nắm Men là gì?";
        ws.Cell(3, 8).Value = "Khởi đầu nhỏ bé âm thầm nhưng lớn mạnh kỳ diệu";
        ws.Cell(3, 9).Value = "Có sức biến đổi sâu xa từ bên trong";
        ws.Cell(3, 10).Value = "Cả A và B đều đúng";
        ws.Cell(3, 11).Value = "Cả A và B đều sai";
        ws.Cell(3, 12).Value = "C";
        ws.Cell(3, 13).Value = "Cả hai dụ ngôn đều nhấn mạnh sức mạnh nội tại nhiệm mầu của ơn Chúa.";
        ws.Cell(3, 14).Value = "Mt 13, 31-33";
        ws.Cell(3, 15).Value = "Kiên nhẫn làm việc lành nhỏ bé mỗi ngày.";

        ws.Columns().AdjustToContents();

        // 3. Tạo Sheet 2: DanhMuc_ThamChieu (StageId & LessonId để copy khi import)
        var refWs = workbook.Worksheets.Add("DanhMuc_ThamChieu");
        refWs.Cell(1, 1).Value = "Loại";
        refWs.Cell(1, 2).Value = "Khối / Hành trình";
        refWs.Cell(1, 3).Value = "STT / Số bài";
        refWs.Cell(1, 4).Value = "Tên Bài / Chặng";
        refWs.Cell(1, 5).Value = "ID (Copy vào StageId hoặc LessonId)";

        for (int c = 1; c <= 5; c++)
        {
            var cell = refWs.Cell(1, c);
            cell.Style.Font.Bold = true;
            cell.Style.Font.FontColor = XLColor.White;
            cell.Style.Fill.BackgroundColor = XLColor.FromArgb(180, 83, 9);
        }

        int refRow = 2;
        var stagesList = _context.Stages.Include(s => s.Journey).OrderBy(s => s.OrderIndex).ToList();
        foreach (var st in stagesList)
        {
            refWs.Cell(refRow, 1).Value = "Chặng (StageId)";
            refWs.Cell(refRow, 2).Value = st.Journey?.Title ?? "";
            refWs.Cell(refRow, 3).Value = st.OrderIndex;
            refWs.Cell(refRow, 4).Value = st.Title;
            refWs.Cell(refRow, 5).Value = st.Id.ToString();
            refRow++;
        }

        var lessonsList = _context.Lessons
            .Include(l => l.Grade)
            .OrderBy(l => l.Grade.OrderIndex)
            .ThenBy(l => l.LessonNumber)
            .ToList();

        foreach (var ls in lessonsList)
        {
            refWs.Cell(refRow, 1).Value = "Bài học (LessonId)";
            refWs.Cell(refRow, 2).Value = ls.Grade?.Name ?? "";
            refWs.Cell(refRow, 3).Value = ls.LessonNumber;
            refWs.Cell(refRow, 4).Value = ls.Title;
            refWs.Cell(refRow, 5).Value = ls.Id.ToString();
            refRow++;
        }

        refWs.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        workbook.SaveAs(ms);
        return ms.ToArray();
    }

    public async Task<ExcelImportResultDto> ImportQuestionsFromExcelAsync(IFormFile file, Guid createdByUserId)
    {
        if (file == null || file.Length == 0)
        {
            throw new ArgumentException("Vui lòng chọn một file Excel (.xlsx) hợp lệ.");
        }

        var result = new ExcelImportResultDto();
        var questionsToAdd = new List<Question>();

        using var stream = file.OpenReadStream();
        using var workbook = new XLWorkbook(stream);
        var worksheet = workbook.Worksheet(1);
        var rows = worksheet.RangeUsed().RowsUsed().Skip(1); // Bỏ qua header

        int rowIndex = 1;

        foreach (var row in rows)
        {
            rowIndex++;
            result.TotalRows++;

            try
            {
                var content = row.Cell(7).Value.ToString()?.Trim();
                if (string.IsNullOrWhiteSpace(content))
                {
                    result.FailedCount++;
                    result.Errors.Add($"Dòng {rowIndex}: Nội dung câu hỏi không được để trống.");
                    continue;
                }

                // Parse StageId & LessonId
                Guid? stageId = null;
                var stageStr = row.Cell(1).Value.ToString()?.Trim();
                if (!string.IsNullOrWhiteSpace(stageStr) && Guid.TryParse(stageStr, out var sGuid))
                {
                    stageId = sGuid;
                }

                Guid? lessonId = null;
                var lessonStr = row.Cell(2).Value.ToString()?.Trim();
                if (!string.IsNullOrWhiteSpace(lessonStr) && Guid.TryParse(lessonStr, out var lGuid))
                {
                    lessonId = lGuid;
                }

                // Parse Branch
                TnttBranch? branch = null;
                var branchStr = row.Cell(3).Value.ToString()?.Trim();
                if (!string.IsNullOrWhiteSpace(branchStr))
                {
                    if (branchStr.Equals("XungToi", StringComparison.OrdinalIgnoreCase) || branchStr == "0")
                        branch = TnttBranch.AuNhi;
                    else if (branchStr.Equals("ThemSuc", StringComparison.OrdinalIgnoreCase) || branchStr == "1")
                        branch = TnttBranch.ThieuNhi;
                    else if (branchStr.Equals("SongDao", StringComparison.OrdinalIgnoreCase) || branchStr == "2")
                        branch = TnttBranch.NghiaSi;
                    else if (branchStr.Equals("VaoDoi", StringComparison.OrdinalIgnoreCase) || branchStr == "3")
                        branch = TnttBranch.HiepSi;
                    else if (Enum.TryParse<TnttBranch>(branchStr, true, out var bVal))
                        branch = bVal;
                }

                // Parse QuestionType
                var qType = QuestionType.MultipleChoice;
                var qTypeStr = row.Cell(4).Value.ToString()?.Trim();
                if (!string.IsNullOrWhiteSpace(qTypeStr) && Enum.TryParse<QuestionType>(qTypeStr, true, out var qtVal))
                {
                    qType = qtVal;
                }

                // Parse Difficulty
                var difficulty = DifficultyLevel.Easy;
                var diffStr = row.Cell(5).Value.ToString()?.Trim();
                if (!string.IsNullOrWhiteSpace(diffStr) && Enum.TryParse<DifficultyLevel>(diffStr, true, out var dVal))
                {
                    difficulty = dVal;
                }

                // Parse AllowShuffleOptions
                var allowShuffle = true;
                var shuffleStr = row.Cell(6).Value.ToString()?.Trim();
                if (!string.IsNullOrWhiteSpace(shuffleStr))
                {
                    if (bool.TryParse(shuffleStr, out var bShuffle))
                    {
                        allowShuffle = bShuffle;
                    }
                    else if (shuffleStr.Equals("0", StringComparison.OrdinalIgnoreCase) ||
                             shuffleStr.Equals("false", StringComparison.OrdinalIgnoreCase) ||
                             shuffleStr.Equals("sai", StringComparison.OrdinalIgnoreCase))
                    {
                        allowShuffle = false;
                    }
                }

                // Options A, B, C, D
                var optA = row.Cell(8).Value.ToString()?.Trim() ?? "";
                var optB = row.Cell(9).Value.ToString()?.Trim() ?? "";
                var optC = row.Cell(10).Value.ToString()?.Trim() ?? "";
                var optD = row.Cell(11).Value.ToString()?.Trim() ?? "";

                if (string.IsNullOrWhiteSpace(optA) || string.IsNullOrWhiteSpace(optB))
                {
                    result.FailedCount++;
                    result.Errors.Add($"Dòng {rowIndex}: Câu hỏi phải có ít nhất 2 đáp án (A và B).");
                    continue;
                }

                var correctKey = row.Cell(12).Value.ToString()?.Trim().ToUpper() ?? "";
                if (correctKey != "A" && correctKey != "B" && correctKey != "C" && correctKey != "D")
                {
                    result.FailedCount++;
                    result.Errors.Add($"Dòng {rowIndex}: Cột 'CorrectOption' phải là một trong các giá trị: A, B, C, hoặc D (hiện tại: '{correctKey}').");
                    continue;
                }

                var explanation = row.Cell(13).Value.ToString()?.Trim() ?? "";
                var bibleCitation = row.Cell(14).Value.ToString()?.Trim() ?? "";
                var livingWordTip = row.Cell(15).Value.ToString()?.Trim() ?? "";

                var question = new Question
                {
                    Id = Guid.NewGuid(),
                    Content = content,
                    QuestionType = qType,
                    Difficulty = difficulty,
                    Branch = branch,
                    AllowShuffleOptions = allowShuffle,
                    Explanation = explanation,
                    BibleCitation = bibleCitation,
                    LivingWordTip = livingWordTip,
                    StageId = stageId,
                    LessonId = lessonId,
                    CreatedByUserId = createdByUserId,
                    CreatedAt = DateTime.UtcNow
                };

                // Add Option A
                question.Options.Add(new QuestionOption
                {
                    Id = Guid.NewGuid(),
                    QuestionId = question.Id,
                    OptionText = optA,
                    IsCorrect = (correctKey == "A")
                });

                // Add Option B
                question.Options.Add(new QuestionOption
                {
                    Id = Guid.NewGuid(),
                    QuestionId = question.Id,
                    OptionText = optB,
                    IsCorrect = (correctKey == "B")
                });

                // Add Option C (nếu có)
                if (!string.IsNullOrWhiteSpace(optC))
                {
                    question.Options.Add(new QuestionOption
                    {
                        Id = Guid.NewGuid(),
                        QuestionId = question.Id,
                        OptionText = optC,
                        IsCorrect = (correctKey == "C")
                    });
                }

                // Add Option D (nếu có)
                if (!string.IsNullOrWhiteSpace(optD))
                {
                    question.Options.Add(new QuestionOption
                    {
                        Id = Guid.NewGuid(),
                        QuestionId = question.Id,
                        OptionText = optD,
                        IsCorrect = (correctKey == "D")
                    });
                }

                // Kiểm tra đáp án đúng có trúng ô bị rỗng không
                if (!question.Options.Any(o => o.IsCorrect))
                {
                    result.FailedCount++;
                    result.Errors.Add($"Dòng {rowIndex}: Đáp án đúng được chọn là '{correctKey}' nhưng nội dung lựa chọn tương ứng đang bị để trống.");
                    continue;
                }

                questionsToAdd.Add(question);
                result.SuccessCount++;
            }
            catch (Exception ex)
            {
                result.FailedCount++;
                result.Errors.Add($"Dòng {rowIndex}: Lỗi xử lý - {ex.Message}");
            }
        }

        if (questionsToAdd.Any())
        {
            await _context.Questions.AddRangeAsync(questionsToAdd);
            await _context.SaveChangesAsync();
        }

        return result;
    }
}
