using System.ComponentModel.DataAnnotations;

namespace FreelanceTrack.API.DTOs;

public record RegisterDto(
    [Required] string Name,
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password,
    decimal DefaultHourlyRate = 0
);

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AuthResponseDto(string Token, UserDto User);

public record UserDto(int Id, string Name, string Email, decimal DefaultHourlyRate);
