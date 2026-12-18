using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HanhTrangDucTin.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddQuizShowAnswerImmediately : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "ShowAnswerImmediately",
                table: "QuizSessions",
                type: "bit",
                nullable: false,
                defaultValue: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ShowAnswerImmediately",
                table: "QuizSessions");
        }
    }
}
