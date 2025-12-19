using System;
using System.Linq;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class HomePageHeroDtoValidator : AbstractValidator<HomePageHeroDto>
    {
        public HomePageHeroDtoValidator()
        {
            RuleFor(x => x.Title1)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Title2)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Subtitle)
                .MaximumLength(2000);

            RuleFor(x => x.Badge)
                .MaximumLength(256);

            RuleFor(x => x.BackgroundImage)
                .MaximumLength(2048)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'Background Image' geçerli bir URL veya göreli yol olmalı.");
        }
    }

    public sealed class CreateHomePageFeatureRequestValidator : AbstractValidator<CreateHomePageFeatureRequest>
    {
        public CreateHomePageFeatureRequestValidator()
        {
            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(2000);
        }
    }

    public sealed class UpdateHomePageFeatureRequestValidator : AbstractValidator<UpdateHomePageFeatureRequest>
    {
        public UpdateHomePageFeatureRequestValidator()
        {
            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(2000);
        }
    }

    public sealed class ReorderHomePageFeaturesRequestValidator : AbstractValidator<ReorderHomePageFeaturesRequest>
    {
        public ReorderHomePageFeaturesRequestValidator()
        {
            RuleFor(x => x.OrderedIds)
                .NotEmpty()
                .Must(ids => ids.All(id => id != Guid.Empty))
                .Must(ids => ids.Distinct().Count() == ids.Count);
        }
    }

    public sealed class UpsertServicePreviewItemRequestValidator : AbstractValidator<UpsertServicePreviewItemRequest>
    {
        public UpsertServicePreviewItemRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Projects)
                .NotEmpty()
                .MaximumLength(64);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0);
        }
    }

    public sealed class UpdateServicesPreviewRequestValidator : AbstractValidator<UpdateServicesPreviewRequest>
    {
        public UpdateServicesPreviewRequestValidator()
        {
            RuleFor(x => x.Items)
                .NotEmpty();

            RuleForEach(x => x.Items)
                .SetValidator(new UpsertServicePreviewItemRequestValidator());
        }
    }
}
