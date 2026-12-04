using FreelanceTrack.API.Data;
using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FreelanceTrack.API.Services;

public interface IInvoiceService
{
    Task<IEnumerable<InvoiceResponseDto>> GetAllAsync(int userId);
    Task<InvoiceResponseDto?> GetByIdAsync(int id, int userId);
    Task<InvoiceResponseDto?> CreateAsync(CreateInvoiceDto dto, int userId);
    Task<InvoiceResponseDto?> UpdateStatusAsync(int id, UpdateInvoiceStatusDto dto, int userId);
    Task<bool> DeleteAsync(int id, int userId);
    Task<DashboardDto> GetDashboardAsync(int userId);
}

public class InvoiceService : IInvoiceService
{
    private readonly AppDbContext _db;

    public InvoiceService(AppDbContext db) => _db = db;

    private IQueryable<InvoiceResponseDto> InvoiceQuery(int userId) =>
        _db.Invoices
            .Where(i => i.Project.Client.UserId == userId)
            .Select(i => new InvoiceResponseDto(
                i.Id, i.ProjectId, i.Project.Title, i.Project.Client.Name,
                i.InvoiceNumber, i.Amount, i.Status.ToString(),
                i.IssuedDate, i.DueDate, i.PaidDate, i.Notes, i.CreatedAt
            ));

    public async Task<IEnumerable<InvoiceResponseDto>> GetAllAsync(int userId) =>
        await InvoiceQuery(userId).OrderByDescending(i => i.IssuedDate).ToListAsync();

    public async Task<InvoiceResponseDto?> GetByIdAsync(int id, int userId) =>
        await InvoiceQuery(userId).FirstOrDefaultAsync(i => i.Id == id);

    public async Task<InvoiceResponseDto?> CreateAsync(CreateInvoiceDto dto, int userId)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .Include(p => p.TimeEntries)
            .FirstOrDefaultAsync(p => p.Id == dto.ProjectId && p.Client.UserId == userId);

        if (project is null) return null;

        var invoiceCount = await _db.Invoices.CountAsync(i => i.Project.Client.UserId == userId);
        var invoiceNumber = $"INV-{DateTime.UtcNow.Year}-{(invoiceCount + 1):D4}";

        var totalHours = project.TimeEntries.Sum(t => t.Hours);
        var amount = totalHours * project.HourlyRate;

        var invoice = new Invoice
        {
            ProjectId = dto.ProjectId,
            InvoiceNumber = invoiceNumber,
            Amount = amount,
            IssuedDate = DateOnly.FromDateTime(DateTime.UtcNow),
            DueDate = dto.DueDate,
            Notes = dto.Notes
        };

        _db.Invoices.Add(invoice);
        await _db.SaveChangesAsync();

        return await GetByIdAsync(invoice.Id, userId);
    }

    public async Task<InvoiceResponseDto?> UpdateStatusAsync(int id, UpdateInvoiceStatusDto dto, int userId)
    {
        var invoice = await _db.Invoices
            .Include(i => i.Project).ThenInclude(p => p.Client)
            .FirstOrDefaultAsync(i => i.Id == id && i.Project.Client.UserId == userId);

        if (invoice is null) return null;

        invoice.Status = dto.Status;
        if (dto.Status == InvoiceStatus.Paid)
            invoice.PaidDate = DateOnly.FromDateTime(DateTime.UtcNow);

        await _db.SaveChangesAsync();
        return await GetByIdAsync(id, userId);
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        var invoice = await _db.Invoices
            .Include(i => i.Project).ThenInclude(p => p.Client)
            .FirstOrDefaultAsync(i => i.Id == id && i.Project.Client.UserId == userId);

        if (invoice is null) return false;

        _db.Invoices.Remove(invoice);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<DashboardDto> GetDashboardAsync(int userId)
    {
        var now = DateTime.UtcNow;
        var startOfMonth = new DateTime(now.Year, now.Month, 1);

        var paidInvoices = await _db.Invoices
            .Where(i => i.Project.Client.UserId == userId && i.Status == InvoiceStatus.Paid)
            .ToListAsync();

        var pendingInvoices = await _db.Invoices
            .Where(i => i.Project.Client.UserId == userId &&
                        (i.Status == InvoiceStatus.Sent || i.Status == InvoiceStatus.Draft))
            .ToListAsync();

        var activeProjects = await _db.Projects
            .CountAsync(p => p.Client.UserId == userId && p.Status == ProjectStatus.Active);

        var thisMonthStart = DateOnly.FromDateTime(startOfMonth);
        var earnedThisMonth = paidInvoices
            .Where(i => i.PaidDate >= thisMonthStart)
            .Sum(i => i.Amount);

        var monthly = paidInvoices
            .GroupBy(i => new { i.PaidDate!.Value.Year, i.PaidDate!.Value.Month })
            .OrderBy(g => g.Key.Year).ThenBy(g => g.Key.Month)
            .TakeLast(6)
            .Select(g => new MonthlyEarningDto(
                $"{g.Key.Year}-{g.Key.Month:D2}",
                g.Sum(i => i.Amount)))
            .ToList();

        return new DashboardDto(
            earnedThisMonth,
            paidInvoices.Sum(i => i.Amount),
            activeProjects,
            pendingInvoices.Count,
            pendingInvoices.Sum(i => i.Amount),
            monthly
        );
    }
}
