using System.ComponentModel.DataAnnotations;

namespace FreelanceTrack.API.DTOs;

public record CreateTimeEntryDto(
    [Required] int ProjectId,
    [Required] string Description,
    [Required, Range(0.1, 24)] decimal Hours,
    [Required] DateOnly Date
);

public record TimeEntryResponseDto(
    int Id,
    int ProjectId,
    string ProjectTitle,
    string Description,
    decimal Hours,
    DateOnly Date,
    decimal Earned,
    DateTime CreatedAt
);
