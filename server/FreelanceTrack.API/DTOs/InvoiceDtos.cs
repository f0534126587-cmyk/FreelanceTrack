using System.ComponentModel.DataAnnotations;
using FreelanceTrack.API.Models;

namespace FreelanceTrack.API.DTOs;

public record CreateInvoiceDto(
    [Required] int ProjectId,
    [Required] DateOnly DueDate,
    string? Notes
);

public record UpdateInvoiceStatusDto([Required] InvoiceStatus Status);

public record InvoiceResponseDto(
    int Id,
    int ProjectId,
    string ProjectTitle,
    string ClientName,
    string InvoiceNumber,
    decimal Amount,
    string Status,
    DateOnly IssuedDate,
    DateOnly DueDate,
    DateOnly? PaidDate,
    string? Notes,
    DateTime CreatedAt
);

public record DashboardDto(
    decimal TotalEarnedThisMonth,
    decimal TotalEarnedAllTime,
    int ActiveProjects,
    int PendingInvoices,
    decimal PendingAmount,
    IEnumerable<MonthlyEarningDto> MonthlyEarnings
);

public record MonthlyEarningDto(string Month, decimal Amount);
