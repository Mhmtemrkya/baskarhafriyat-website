using System;
using System.Linq;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class CreateServiceRequestValidator : AbstractValidator<CreateServiceRequest>
    {
        public CreateServiceRequestValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(2000);

            RuleFor(x => x.Features)
                .NotEmpty();

            RuleForEach(x => x.Features)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Image)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);
        }
    }

    public sealed class UpdateServiceRequestValidator : AbstractValidator<UpdateServiceRequest>
    {
        public UpdateServiceRequestValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(2000);

            RuleFor(x => x.Features)
                .NotEmpty();

            RuleForEach(x => x.Features)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Image)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class CreateAdditionalServiceRequestValidator : AbstractValidator<CreateAdditionalServiceRequest>
    {
        public CreateAdditionalServiceRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(256);
        }
    }
}
