using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using FreelanceTrack.API.Services;
using Xunit;

namespace FreelanceTrack.Tests;

public class ClientServiceTests
{
    private (ClientService service, int userId) CreateServiceWithUser(string dbName)
    {
        var db = TestHelpers.CreateInMemoryDb(dbName);
        var user = new User { Name = "Owner", Email = "owner@test.com", PasswordHash = "hash" };
        db.Users.Add(user);
        db.SaveChanges();
        return (new ClientService(db), user.Id);
    }

    [Fact]
    public async Task CreateClient_ReturnsNewClient()
    {
        var (service, userId) = CreateServiceWithUser(nameof(CreateClient_ReturnsNewClient));
        var dto = new CreateClientDto("Acme Corp", "acme@corp.com", "0501234567", "Acme");

        var result = await service.CreateAsync(dto, userId);

        Assert.NotNull(result);
        Assert.Equal("Acme Corp", result.Name);
        Assert.Equal("acme@corp.com", result.Email);
        Assert.Equal(0, result.ProjectCount);
    }

    [Fact]
    public async Task GetAll_ReturnsOnlyUserClients()
    {
        var db = TestHelpers.CreateInMemoryDb(nameof(GetAll_ReturnsOnlyUserClients));
        var user1 = new User { Name = "User1", Email = "u1@test.com", PasswordHash = "h" };
        var user2 = new User { Name = "User2", Email = "u2@test.com", PasswordHash = "h" };
        db.Users.AddRange(user1, user2);
        db.SaveChanges();

        var service = new ClientService(db);
        await service.CreateAsync(new CreateClientDto("Client A", "a@a.com", null, null), user1.Id);
        await service.CreateAsync(new CreateClientDto("Client B", "b@b.com", null, null), user1.Id);
        await service.CreateAsync(new CreateClientDto("Client C", "c@c.com", null, null), user2.Id);

        var user1Clients = await service.GetAllAsync(user1.Id);

        Assert.Equal(2, user1Clients.Count());
    }

    [Fact]
    public async Task DeleteClient_RemovesClient()
    {
        var (service, userId) = CreateServiceWithUser(nameof(DeleteClient_RemovesClient));
        var client = await service.CreateAsync(new CreateClientDto("Test", "t@t.com", null, null), userId);

        var deleted = await service.DeleteAsync(client.Id, userId);
        var clients = await service.GetAllAsync(userId);

        Assert.True(deleted);
        Assert.Empty(clients);
    }

    [Fact]
    public async Task DeleteClient_WithWrongUserId_ReturnsFalse()
    {
        var (service, userId) = CreateServiceWithUser(nameof(DeleteClient_WithWrongUserId_ReturnsFalse));
        var client = await service.CreateAsync(new CreateClientDto("Test", "t@t.com", null, null), userId);

        var deleted = await service.DeleteAsync(client.Id, userId + 999);

        Assert.False(deleted);
    }

    [Fact]
    public async Task UpdateClient_ChangesFields()
    {
        var (service, userId) = CreateServiceWithUser(nameof(UpdateClient_ChangesFields));
        var client = await service.CreateAsync(new CreateClientDto("Old Name", "old@test.com", null, null), userId);

        var updated = await service.UpdateAsync(client.Id,
            new UpdateClientDto("New Name", "new@test.com", "050-000-0000", "NewCo"), userId);

        Assert.NotNull(updated);
        Assert.Equal("New Name", updated.Name);
        Assert.Equal("NewCo", updated.Company);
    }
}
