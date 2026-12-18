using HanhTrangDucTin.Services.DTOs.Admin;
using Microsoft.AspNetCore.Http;

namespace HanhTrangDucTin.Services.Interfaces;

public interface IAdminService
{
    Task<AdminMetadataDto> GetMetadataAsync();

    // Questions Management
    Task<PagedResultDto<AdminQuestionDto>> GetQuestionsPagedAsync(AdminQuestionFilterDto filter);
    Task<AdminQuestionDto> GetQuestionByIdAsync(Guid id);
    Task<AdminQuestionDto> CreateQuestionAsync(CreateOrUpdateQuestionDto dto, Guid createdByUserId);
    Task<AdminQuestionDto> UpdateQuestionAsync(Guid id, CreateOrUpdateQuestionDto dto);
    Task<bool> DeleteQuestionAsync(Guid id);
    Task<bool> ToggleShuffleOptionsAsync(Guid id, bool allowShuffle);
    Task<bool> ToggleActiveAsync(Guid id, bool isActive);

    // Journeys & Stages Management
    Task<Guid> CreateJourneyAsync(CreateOrUpdateJourneyDto dto);
    Task<bool> UpdateJourneyAsync(Guid id, CreateOrUpdateJourneyDto dto);
    Task<bool> DeleteJourneyAsync(Guid id);

    Task<Guid> CreateStageAsync(CreateOrUpdateStageDto dto);
    Task<bool> UpdateStageAsync(Guid id, CreateOrUpdateStageDto dto);
    Task<bool> DeleteStageAsync(Guid id);

    // Lessons Management
    Task<MetadataLessonDto> CreateLessonAsync(CreateOrUpdateLessonDto dto);
    Task<bool> UpdateLessonAsync(Guid id, CreateOrUpdateLessonDto dto);
    Task<bool> DeleteLessonAsync(Guid id);
    byte[] GenerateLessonExcelTemplate();
    Task<ExcelImportResultDto> ImportLessonsFromExcelAsync(Guid gradeId, IFormFile file);

    // Excel Import / Export using ClosedXML
    byte[] GenerateQuestionExcelTemplate();
    Task<ExcelImportResultDto> ImportQuestionsFromExcelAsync(IFormFile file, Guid createdByUserId);
}
