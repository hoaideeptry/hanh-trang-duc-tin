using HanhTrangDucTin.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Data.Context;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<ParishClass> ParishClasses => Set<ParishClass>();
    public DbSet<Grade> Grades => Set<Grade>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
    public DbSet<Journey> Journeys => Set<Journey>();
    public DbSet<Stage> Stages => Set<Stage>();
    public DbSet<UserStageProgress> UserStageProgresses => Set<UserStageProgress>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<QuestionOption> QuestionOptions => Set<QuestionOption>();
    public DbSet<ArenaRecord> ArenaRecords => Set<ArenaRecord>();
    public DbSet<QuizSession> QuizSessions => Set<QuizSession>();
    public DbSet<QuizParticipantResult> QuizParticipantResults => Set<QuizParticipantResult>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Username).IsUnique();
            entity.Property(e => e.Username).HasMaxLength(50).IsRequired();
            entity.Property(e => e.PasswordHash).IsRequired();
            entity.Property(e => e.PinCode).HasMaxLength(10);
            entity.Property(e => e.SaintName).HasMaxLength(50);
            entity.Property(e => e.FullName).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Role).HasConversion<string>().HasMaxLength(20);
            entity.Property(e => e.Branch).HasConversion<string>().HasMaxLength(20);

            entity.HasOne(u => u.ParishClass)
                  .WithMany(c => c.Students)
                  .HasForeignKey(u => u.ClassId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // 2. ParishClass
        modelBuilder.Entity<ParishClass>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ClassName).HasMaxLength(100).IsRequired();
            entity.Property(e => e.SchoolYear).HasMaxLength(20).IsRequired();

            entity.HasOne(c => c.Grade)
                  .WithMany(g => g.Classes)
                  .HasForeignKey(c => c.GradeId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // 3. Grade
        modelBuilder.Entity<Grade>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
        });

        // 4. Lesson
        modelBuilder.Entity<Lesson>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();

            entity.HasOne(l => l.Grade)
                  .WithMany(g => g.Lessons)
                  .HasForeignKey(l => l.GradeId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // 5. Journey
        modelBuilder.Entity<Journey>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.CoverImageUrl).HasMaxLength(500);
        });

        // 6. Stage
        modelBuilder.Entity<Stage>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.BibleRef).HasMaxLength(100);
            entity.Property(e => e.IconKey).HasMaxLength(50);
            entity.Property(e => e.ThemeColor).HasMaxLength(20);

            entity.HasOne(s => s.Journey)
                  .WithMany(j => j.Stages)
                  .HasForeignKey(s => s.JourneyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // 7. UserStageProgress (Tránh Multiple Cascade Paths trong SQL Server)
        modelBuilder.Entity<UserStageProgress>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.UserId, e.StageId }).IsUnique();

            entity.HasOne(p => p.User)
                  .WithMany(u => u.StageProgresses)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Stage)
                  .WithMany(s => s.UserProgresses)
                  .HasForeignKey(p => p.StageId)
                  .OnDelete(DeleteBehavior.Restrict); // Dùng Restrict để tránh multiple cascade paths
        });

        // 8. Question
        modelBuilder.Entity<Question>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Content).IsRequired();
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.QuestionType).HasConversion<string>().HasMaxLength(20);
            entity.Property(e => e.Difficulty).HasConversion<string>().HasMaxLength(20);
            entity.Property(e => e.Branch).HasConversion<string>().HasMaxLength(20);
            entity.Property(e => e.BibleCitation).HasMaxLength(100);

            entity.HasOne(q => q.Lesson)
                  .WithMany(l => l.Questions)
                  .HasForeignKey(q => q.LessonId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(q => q.Stage)
                  .WithMany(s => s.Questions)
                  .HasForeignKey(q => q.StageId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(q => q.CreatedByUser)
                  .WithMany(u => u.CreatedQuestions)
                  .HasForeignKey(q => q.CreatedByUserId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // 9. QuestionOption
        modelBuilder.Entity<QuestionOption>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.OptionText).HasMaxLength(500).IsRequired();

            entity.HasOne(o => o.Question)
                  .WithMany(q => q.Options)
                  .HasForeignKey(o => o.QuestionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // 10. ArenaRecord
        modelBuilder.Entity<ArenaRecord>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.PlayerName).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Branch).HasConversion<string>().HasMaxLength(20);

            entity.HasOne(e => e.User)
                  .WithMany()
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // 11. QuizSession
        modelBuilder.Entity<QuizSession>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.RoomCode).IsUnique();
            entity.Property(e => e.RoomCode).HasMaxLength(12).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.QuizType).HasMaxLength(20).IsRequired();
            entity.Property(e => e.ShowAnswerImmediately).HasDefaultValue(true);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
        });

        // 12. QuizParticipantResult
        modelBuilder.Entity<QuizParticipantResult>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.PlayerName).HasMaxLength(100).IsRequired();

            entity.HasOne(r => r.QuizSession)
                  .WithMany(s => s.Results)
                  .HasForeignKey(r => r.QuizSessionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
