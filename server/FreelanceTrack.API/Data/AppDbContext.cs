using FreelanceTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FreelanceTrack.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<TimeEntry> TimeEntries => Set<TimeEntry>();
    public DbSet<Invoice> Invoices => Set<Invoice>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.DefaultHourlyRate).HasColumnType("decimal(10,2)");
        });

        modelBuilder.Entity<Client>(e =>
        {
            e.HasOne(c => c.User).WithMany(u => u.Clients)
             .HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Project>(e =>
        {
            e.HasOne(p => p.Client).WithMany(c => c.Projects)
             .HasForeignKey(p => p.ClientId).OnDelete(DeleteBehavior.Cascade);
            e.Property(p => p.HourlyRate).HasColumnType("decimal(10,2)");
            e.Property(p => p.Status).HasConversion<string>();
        });

        modelBuilder.Entity<TimeEntry>(e =>
        {
            e.HasOne(t => t.Project).WithMany(p => p.TimeEntries)
             .HasForeignKey(t => t.ProjectId).OnDelete(DeleteBehavior.Cascade);
            e.Property(t => t.Hours).HasColumnType("decimal(5,2)");
        });

        modelBuilder.Entity<Invoice>(e =>
        {
            e.HasOne(i => i.Project).WithMany(p => p.Invoices)
             .HasForeignKey(i => i.ProjectId).OnDelete(DeleteBehavior.Cascade);
            e.Property(i => i.Amount).HasColumnType("decimal(10,2)");
            e.Property(i => i.Status).HasConversion<string>();
        });
    }
}
