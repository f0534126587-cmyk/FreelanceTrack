namespace FreelanceTrack.API.Models;

public enum InvoiceStatus
{
    Draft,
    Sent,
    Paid,
    Overdue
}

public class Invoice
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public DateOnly IssuedDate { get; set; }
    public DateOnly DueDate { get; set; }
    public DateOnly? PaidDate { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Project Project { get; set; } = null!;
}
