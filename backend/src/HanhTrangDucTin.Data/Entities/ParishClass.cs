namespace HanhTrangDucTin.Data.Entities;

public class ParishClass
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string ClassName { get; set; } = string.Empty; // VD: Xưng Tội 1A, Thêm Sức 2B
    public Guid GradeId { get; set; }
    public string SchoolYear { get; set; } = string.Empty; // VD: 2024-2025

    // Navigation properties
    public virtual Grade Grade { get; set; } = null!;
    public virtual ICollection<User> Students { get; set; } = new List<User>();
}
