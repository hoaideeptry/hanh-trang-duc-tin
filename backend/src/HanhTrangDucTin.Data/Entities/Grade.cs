namespace HanhTrangDucTin.Data.Entities;

public class Grade
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty; // Khối Khai Tâm, Khối Xưng Tội, Khối Thêm Sức, Khối Sống Đạo, Khối Vào Đời
    public int OrderIndex { get; set; }

    // Navigation properties
    public virtual ICollection<ParishClass> Classes { get; set; } = new List<ParishClass>();
    public virtual ICollection<Lesson> Lessons { get; set; } = new List<Lesson>();
}
