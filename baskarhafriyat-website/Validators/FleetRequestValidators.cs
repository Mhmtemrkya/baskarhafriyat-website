using System;
using System.Linq;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class MachineSpecsDtoValidator : AbstractValidator<MachineSpecsDto>
    {
        public MachineSpecsDtoValidator()
        {
            RuleFor(x => x.Power)
                .MaximumLength(64);

            RuleFor(x => x.Bucket)
                .MaximumLength(64);

            RuleFor(x => x.Reach)
                .MaximumLength(64);

            RuleFor(x => x.Year)
                .MaximumLength(16);
        }
    }

    public sealed class CreateMachineRequestValidator : AbstractValidator<CreateMachineRequest>
    {
        public CreateMachineRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Category)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Capacity)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Specs)
                .NotNull()
                .SetValidator(new MachineSpecsDtoValidator());

            RuleFor(x => x.Image)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(2000);
        }
    }

    public sealed class UpdateMachineRequestValidator : AbstractValidator<UpdateMachineRequest>
    {
        public UpdateMachineRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Category)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Capacity)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Specs)
                .NotNull()
                .SetValidator(new MachineSpecsDtoValidator());

            RuleFor(x => x.Image)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.Description)
                .NotEmpty()
                .MaximumLength(2000);
        }
    }

    public sealed class ReorderFleetRequestValidator : AbstractValidator<ReorderFleetRequest>
    {
        public ReorderFleetRequestValidator()
        {
            RuleFor(x => x.OrderedIds)
                .NotEmpty()
                .Must(ids => ids.All(id => id != Guid.Empty))
                .Must(ids => ids.Distinct().Count() == ids.Count);
        }
    }

    public sealed class BulkDeleteFleetRequestValidator : AbstractValidator<BulkDeleteFleetRequest>
    {
        public BulkDeleteFleetRequestValidator()
        {
            RuleFor(x => x.Ids)
                .NotEmpty()
                .Must(ids => ids.All(id => id != Guid.Empty))
                .Must(ids => ids.Distinct().Count() == ids.Count);
        }
    }
}
