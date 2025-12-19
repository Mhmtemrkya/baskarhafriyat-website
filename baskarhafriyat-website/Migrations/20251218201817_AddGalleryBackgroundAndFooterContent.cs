using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace baskarhafriyat_website.Migrations
{
    /// <inheritdoc />
    public partial class AddGalleryBackgroundAndFooterContent : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BackgroundImage",
                table: "GallerySettings",
                type: "varchar(2048)",
                maxLength: 2048,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "PrivacyContent",
                table: "FooterSettings",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "TermsContent",
                table: "FooterSettings",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BackgroundImage",
                table: "GallerySettings");

            migrationBuilder.DropColumn(
                name: "PrivacyContent",
                table: "FooterSettings");

            migrationBuilder.DropColumn(
                name: "TermsContent",
                table: "FooterSettings");
        }
    }
}
