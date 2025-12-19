using System;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class AboutStoryDtoValidator : AbstractValidator<AboutStoryDto>
    {
        public AboutStoryDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Paragraph1)
                .NotEmpty()
                .MaximumLength(4000);

            RuleFor(x => x.Paragraph2)
                .NotEmpty()
                .MaximumLength(4000);

            RuleFor(x => x.Paragraph3)
                .NotEmpty()
                .MaximumLength(4000);

            RuleFor(x => x.Image)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);
        }
    }

    public sealed class CreateAboutValueRequestValidator : AbstractValidator<CreateAboutValueRequest>
    {
        public CreateAboutValueRequestValidator()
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

    public sealed class UpdateAboutValueRequestValidator : AbstractValidator<UpdateAboutValueRequest>
    {
        public UpdateAboutValueRequestValidator()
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

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class UpdateAboutStatRequestValidator : AbstractValidator<UpdateAboutStatRequest>
    {
        public UpdateAboutStatRequestValidator()
        {
            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Value)
                .NotEmpty()
                .MaximumLength(64);

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class CreateAboutTimelineItemRequestValidator : AbstractValidator<CreateAboutTimelineItemRequest>
    {
        public CreateAboutTimelineItemRequestValidator()
        {
            RuleFor(x => x.Year)
                .NotEmpty()
                .MaximumLength(16);

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(1000);
        }
    }

    public sealed class UpdateAboutTimelineItemRequestValidator : AbstractValidator<UpdateAboutTimelineItemRequest>
    {
        public UpdateAboutTimelineItemRequestValidator()
        {
            RuleFor(x => x.Year)
                .NotEmpty()
                .MaximumLength(16);

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(1000);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }
}
