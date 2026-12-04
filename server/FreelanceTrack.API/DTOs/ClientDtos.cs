using System.ComponentModel.DataAnnotations;

namespace FreelanceTrack.API.DTOs;

public record CreateClientDto(
    [Required] string Name,
    [Required, EmailAddress] string Email,
    string? Phone,
    string? Company
);

public record UpdateClientDto(
    [Required] string Name,
    [Required, EmailAddress] string Email,
    string? Phone,
    string? Company
);

public record ClientResponseDto(
    int Id,
    string Name,
    string Email,
    string? Phone,
    string? Company,
    DateTime CreatedAt,
    int ProjectCount
);
