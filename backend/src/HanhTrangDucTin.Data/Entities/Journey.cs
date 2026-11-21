namespace HanhTrangDucTin.Data.Entities;

public class Journey
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty; // VD: Hành trình Năm Thánh 2025: Những Dụ Ngôn Nước Trời
    public string Description { get; set; } = string.Empty;
    public string CoverImageUrl { get; set; } = string.Empty;
    public int OrderIndex { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation properties
    public virtual ICollection<Stage> Stages { get; set; } = new List<Stage>();
}
