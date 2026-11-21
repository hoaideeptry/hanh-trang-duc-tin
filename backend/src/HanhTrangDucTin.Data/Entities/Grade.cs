namespace HanhTrangDucTin.Data.Entities;

public class Grade
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty; // Khai Tâm, Xưng Tội 1-3, Thêm Sức 1-3, Sống Đạo
    public int OrderIndex { get; set; }

    // Navigation properties
    public virtual ICollection<ParishClass> Classes { get; set; } = new List<ParishClass>();
    public virtual ICollection<Lesson> Lessons { get; set; } = new List<Lesson>();
}
