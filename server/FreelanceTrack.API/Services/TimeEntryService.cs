using FreelanceTrack.API.Data;
using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FreelanceTrack.API.Services;

public interface ITimeEntryService
{
    Task<IEnumerable<TimeEntryResponseDto>> GetByProjectAsync(int projectId, int userId);
    Task<TimeEntryResponseDto?> CreateAsync(CreateTimeEntryDto dto, int userId);
    Task<bool> DeleteAsync(int id, int userId);
}

public class TimeEntryService : ITimeEntryService
{
    private readonly AppDbContext _db;

    public TimeEntryService(AppDbContext db) => _db = db;

    public async Task<IEnumerable<TimeEntryResponseDto>> GetByProjectAsync(int projectId, int userId)
    {
        return await _db.TimeEntries
            .Where(t => t.ProjectId == projectId && t.Project.Client.UserId == userId)
            .Select(t => new TimeEntryResponseDto(
                t.Id,
                t.ProjectId,
                t.Project.Title,
                t.Description,
                t.Hours,
                t.Date,
                t.Hours * t.Project.HourlyRate,
                t.CreatedAt
            ))
            .OrderByDescending(t => t.Date)
            .ToListAsync();
    }

    public async Task<TimeEntryResponseDto?> CreateAsync(CreateTimeEntryDto dto, int userId)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .FirstOrDefaultAsync(p => p.Id == dto.ProjectId && p.Client.UserId == userId);

        if (project is null) return null;

        var entry = new TimeEntry
        {
            ProjectId = dto.ProjectId,
            Description = dto.Description,
            Hours = dto.Hours,
            Date = dto.Date
        };

        _db.TimeEntries.Add(entry);
        await _db.SaveChangesAsync();

        return new TimeEntryResponseDto(
            entry.Id, entry.ProjectId, project.Title,
            entry.Description, entry.Hours, entry.Date,
            entry.Hours * project.HourlyRate, entry.CreatedAt);
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        var entry = await _db.TimeEntries
            .Include(t => t.Project).ThenInclude(p => p.Client)
            .FirstOrDefaultAsync(t => t.Id == id && t.Project.Client.UserId == userId);

        if (entry is null) return false;

        _db.TimeEntries.Remove(entry);
        await _db.SaveChangesAsync();
        return true;
    }
}
