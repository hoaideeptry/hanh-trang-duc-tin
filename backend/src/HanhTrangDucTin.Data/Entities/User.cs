using HanhTrangDucTin.Data.Enums;

namespace HanhTrangDucTin.Data.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? PinCode { get; set; } // Dành cho thiếu nhi đăng nhập nhanh
    public string SaintName { get; set; } = string.Empty; // Tên Thánh (Maria, Giuse, Phêrô...)
    public string FullName { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.ThieuNhi;
    public TnttBranch? Branch { get; set; } // Ngành TNTT
    public Guid? ClassId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ParishClass? ParishClass { get; set; }
    public virtual ICollection<UserStageProgress> StageProgresses { get; set; } = new List<UserStageProgress>();
    public virtual ICollection<Question> CreatedQuestions { get; set; } = new List<Question>();
}
