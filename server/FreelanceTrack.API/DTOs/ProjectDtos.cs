using System.ComponentModel.DataAnnotations;
using FreelanceTrack.API.Models;

namespace FreelanceTrack.API.DTOs;

public record CreateProjectDto(
    [Required] int ClientId,
    [Required] string Title,
    string? Description,
    [Required] decimal HourlyRate
);

public record UpdateProjectDto(
    [Required] string Title,
    string? Description,
    ProjectStatus Status,
    [Required] decimal HourlyRate
);

public record ProjectResponseDto(
    int Id,
    int ClientId,
    string ClientName,
    string Title,
    string? Description,
    string Status,
    decimal HourlyRate,
    decimal TotalHours,
    decimal TotalEarned,
    DateTime CreatedAt
);
