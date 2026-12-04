using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using FreelanceTrack.API.Services;
using Xunit;

namespace FreelanceTrack.Tests;

public class ProjectServiceTests
{
    private (ProjectService service, int userId, int clientId) CreateServiceWithClient(string dbName)
    {
        var db = TestHelpers.CreateInMemoryDb(dbName);
        var user = new User { Name = "Owner", Email = "owner@test.com", PasswordHash = "hash" };
        db.Users.Add(user);
        db.SaveChanges();

        var client = new Client { UserId = user.Id, Name = "Test Client", Email = "client@test.com" };
        db.Clients.Add(client);
        db.SaveChanges();

        return (new ProjectService(db), user.Id, client.Id);
    }

    [Fact]
    public async Task CreateProject_WithValidClient_ReturnsProject()
    {
        var (service, userId, clientId) = CreateServiceWithClient(nameof(CreateProject_WithValidClient_ReturnsProject));

        var result = await service.CreateAsync(
            new CreateProjectDto(clientId, "Website Redesign", "Full redesign", 80), userId);

        Assert.NotNull(result);
        Assert.Equal("Website Redesign", result.Title);
        Assert.Equal(80, result.HourlyRate);
        Assert.Equal(0, result.TotalHours);
        Assert.Equal("Active", result.Status);
    }

    [Fact]
    public async Task CreateProject_WithInvalidClient_ReturnsNull()
    {
        var (service, userId, _) = CreateServiceWithClient(nameof(CreateProject_WithInvalidClient_ReturnsNull));

        var result = await service.CreateAsync(
            new CreateProjectDto(9999, "Project", null, 50), userId);

        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateProject_ChangesStatus()
    {
        var (service, userId, clientId) = CreateServiceWithClient(nameof(UpdateProject_ChangesStatus));
        var project = await service.CreateAsync(
            new CreateProjectDto(clientId, "My Project", null, 60), userId);

        var updated = await service.UpdateAsync(project!.Id,
            new UpdateProjectDto("My Project", null, ProjectStatus.Completed, 60), userId);

        Assert.Equal("Completed", updated!.Status);
    }

    [Fact]
    public async Task GetAll_ReturnsOnlyUserProjects()
    {
        var db = TestHelpers.CreateInMemoryDb(nameof(GetAll_ReturnsOnlyUserProjects));
        var user1 = new User { Name = "U1", Email = "u1@test.com", PasswordHash = "h" };
        var user2 = new User { Name = "U2", Email = "u2@test.com", PasswordHash = "h" };
        db.Users.AddRange(user1, user2);
        db.SaveChanges();

        var c1 = new Client { UserId = user1.Id, Name = "C1", Email = "c1@test.com" };
        var c2 = new Client { UserId = user2.Id, Name = "C2", Email = "c2@test.com" };
        db.Clients.AddRange(c1, c2);
        db.SaveChanges();

        var service = new ProjectService(db);
        await service.CreateAsync(new CreateProjectDto(c1.Id, "P1", null, 50), user1.Id);
        await service.CreateAsync(new CreateProjectDto(c2.Id, "P2", null, 50), user2.Id);

        var user1Projects = await service.GetAllAsync(user1.Id);

        Assert.Single(user1Projects);
        Assert.Equal("P1", user1Projects.First().Title);
    }
}
