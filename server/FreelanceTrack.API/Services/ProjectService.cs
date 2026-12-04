using FreelanceTrack.API.Data;
using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FreelanceTrack.API.Services;

public interface IProjectService
{
    Task<IEnumerable<ProjectResponseDto>> GetAllAsync(int userId);
    Task<IEnumerable<ProjectResponseDto>> GetByClientAsync(int clientId, int userId);
    Task<ProjectResponseDto?> GetByIdAsync(int id, int userId);
    Task<ProjectResponseDto?> CreateAsync(CreateProjectDto dto, int userId);
    Task<ProjectResponseDto?> UpdateAsync(int id, UpdateProjectDto dto, int userId);
    Task<bool> DeleteAsync(int id, int userId);
}

public class ProjectService : IProjectService
{
    private readonly AppDbContext _db;

    public ProjectService(AppDbContext db) => _db = db;

    private IQueryable<ProjectResponseDto> ProjectQuery(int userId) =>
        _db.Projects
            .Where(p => p.Client.UserId == userId)
            .Select(p => new ProjectResponseDto(
                p.Id,
                p.ClientId,
                p.Client.Name,
                p.Title,
                p.Description,
                p.Status.ToString(),
                p.HourlyRate,
                p.TimeEntries.Sum(t => t.Hours),
                p.TimeEntries.Sum(t => t.Hours) * p.HourlyRate,
                p.CreatedAt
            ));

    public async Task<IEnumerable<ProjectResponseDto>> GetAllAsync(int userId) =>
        await ProjectQuery(userId).OrderByDescending(p => p.CreatedAt).ToListAsync();

    public async Task<IEnumerable<ProjectResponseDto>> GetByClientAsync(int clientId, int userId) =>
        await ProjectQuery(userId).Where(p => p.ClientId == clientId).ToListAsync();

    public async Task<ProjectResponseDto?> GetByIdAsync(int id, int userId) =>
        await ProjectQuery(userId).FirstOrDefaultAsync(p => p.Id == id);

    public async Task<ProjectResponseDto?> CreateAsync(CreateProjectDto dto, int userId)
    {
        var clientExists = await _db.Clients.AnyAsync(c => c.Id == dto.ClientId && c.UserId == userId);
        if (!clientExists) return null;

        var project = new Project
        {
            ClientId = dto.ClientId,
            Title = dto.Title,
            Description = dto.Description,
            HourlyRate = dto.HourlyRate
        };

        _db.Projects.Add(project);
        await _db.SaveChangesAsync();

        return await GetByIdAsync(project.Id, userId);
    }

    public async Task<ProjectResponseDto?> UpdateAsync(int id, UpdateProjectDto dto, int userId)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .FirstOrDefaultAsync(p => p.Id == id && p.Client.UserId == userId);

        if (project is null) return null;

        project.Title = dto.Title;
        project.Description = dto.Description;
        project.Status = dto.Status;
        project.HourlyRate = dto.HourlyRate;

        await _db.SaveChangesAsync();
        return await GetByIdAsync(id, userId);
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        var project = await _db.Projects
            .Include(p => p.Client)
            .FirstOrDefaultAsync(p => p.Id == id && p.Client.UserId == userId);

        if (project is null) return false;

        _db.Projects.Remove(project);
        await _db.SaveChangesAsync();
        return true;
    }
}
