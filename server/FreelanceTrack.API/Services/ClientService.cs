using FreelanceTrack.API.Data;
using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FreelanceTrack.API.Services;

public interface IClientService
{
    Task<IEnumerable<ClientResponseDto>> GetAllAsync(int userId);
    Task<ClientResponseDto?> GetByIdAsync(int id, int userId);
    Task<ClientResponseDto> CreateAsync(CreateClientDto dto, int userId);
    Task<ClientResponseDto?> UpdateAsync(int id, UpdateClientDto dto, int userId);
    Task<bool> DeleteAsync(int id, int userId);
}

public class ClientService : IClientService
{
    private readonly AppDbContext _db;

    public ClientService(AppDbContext db) => _db = db;

    public async Task<IEnumerable<ClientResponseDto>> GetAllAsync(int userId)
    {
        return await _db.Clients
            .Where(c => c.UserId == userId)
            .Select(c => new ClientResponseDto(
                c.Id, c.Name, c.Email, c.Phone, c.Company,
                c.CreatedAt, c.Projects.Count))
            .OrderBy(c => c.Name)
            .ToListAsync();
    }

    public async Task<ClientResponseDto?> GetByIdAsync(int id, int userId)
    {
        return await _db.Clients
            .Where(c => c.Id == id && c.UserId == userId)
            .Select(c => new ClientResponseDto(
                c.Id, c.Name, c.Email, c.Phone, c.Company,
                c.CreatedAt, c.Projects.Count))
            .FirstOrDefaultAsync();
    }

    public async Task<ClientResponseDto> CreateAsync(CreateClientDto dto, int userId)
    {
        var client = new Client
        {
            UserId = userId,
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Company = dto.Company
        };

        _db.Clients.Add(client);
        await _db.SaveChangesAsync();

        return new ClientResponseDto(client.Id, client.Name, client.Email,
            client.Phone, client.Company, client.CreatedAt, 0);
    }

    public async Task<ClientResponseDto?> UpdateAsync(int id, UpdateClientDto dto, int userId)
    {
        var client = await _db.Clients.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
        if (client is null) return null;

        client.Name = dto.Name;
        client.Email = dto.Email;
        client.Phone = dto.Phone;
        client.Company = dto.Company;

        await _db.SaveChangesAsync();

        var projectCount = await _db.Projects.CountAsync(p => p.ClientId == id);
        return new ClientResponseDto(client.Id, client.Name, client.Email,
            client.Phone, client.Company, client.CreatedAt, projectCount);
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        var client = await _db.Clients.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
        if (client is null) return false;

        _db.Clients.Remove(client);
        await _db.SaveChangesAsync();
        return true;
    }
}
