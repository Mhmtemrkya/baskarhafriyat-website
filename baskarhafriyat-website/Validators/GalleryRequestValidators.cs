using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class GalleryImageCreateDtoValidator : AbstractValidator<GalleryImageCreateDto>
    {
        public GalleryImageCreateDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(200);

            RuleFor(x => x.Description)
                .MaximumLength(500);

            RuleFor(x => x.ImageUrl)
                .NotEmpty()
                .MaximumLength(500)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath)
                .WithMessage("'Image URL' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.ThumbnailUrl)
                .MaximumLength(500)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'Thumbnail URL' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.MediumUrl)
                .MaximumLength(500)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'Medium URL' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.Category)
                .MaximumLength(100);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0);
        }
    }

    public sealed class GalleryImageUpdateDtoValidator : AbstractValidator<GalleryImageUpdateDto>
    {
        public GalleryImageUpdateDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(200);

            RuleFor(x => x.Description)
                .MaximumLength(500);

            RuleFor(x => x.ImageUrl)
                .NotEmpty()
                .MaximumLength(500)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath)
                .WithMessage("'Image URL' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.ThumbnailUrl)
                .MaximumLength(500)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'Thumbnail URL' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.MediumUrl)
                .MaximumLength(500)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'Medium URL' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.Category)
                .MaximumLength(100);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0);
        }
    }

    public sealed class GallerySettingsDtoValidator : AbstractValidator<GallerySettingsDto>
    {
        public GallerySettingsDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(200);

            RuleFor(x => x.Subtitle)
                .NotEmpty()
                .MaximumLength(500);

            RuleFor(x => x.Description)
                .MaximumLength(2000);

            RuleFor(x => x.BackgroundImage)
                .MaximumLength(2048)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'Background Image' geçerli bir URL veya göreli yol olmalı.");

            RuleFor(x => x.ItemsPerPage)
                .InclusiveBetween(4, 50);
        }
    }
}
