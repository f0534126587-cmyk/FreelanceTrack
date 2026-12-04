using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Models;
using FreelanceTrack.API.Services;
using Moq;
using Xunit;

namespace FreelanceTrack.Tests;

public class AuthServiceTests
{
    private AuthService CreateService(string dbName)
    {
        var db = TestHelpers.CreateInMemoryDb(dbName);
        var jwtMock = new Mock<IJwtService>();
        jwtMock.Setup(j => j.GenerateToken(It.IsAny<User>())).Returns("fake-token");
        return new AuthService(db, jwtMock.Object);
    }

    [Fact]
    public async Task Register_WithNewEmail_ReturnsToken()
    {
        var service = CreateService(nameof(Register_WithNewEmail_ReturnsToken));
        var dto = new RegisterDto("John", "john@test.com", "password123", 50);

        var result = await service.RegisterAsync(dto);

        Assert.NotNull(result);
        Assert.Equal("fake-token", result.Token);
        Assert.Equal("John", result.User.Name);
        Assert.Equal("john@test.com", result.User.Email);
    }

    [Fact]
    public async Task Register_WithDuplicateEmail_ReturnsNull()
    {
        var service = CreateService(nameof(Register_WithDuplicateEmail_ReturnsNull));
        var dto = new RegisterDto("John", "john@test.com", "password123");

        await service.RegisterAsync(dto);
        var result = await service.RegisterAsync(dto);

        Assert.Null(result);
    }

    [Fact]
    public async Task Login_WithValidCredentials_ReturnsToken()
    {
        var service = CreateService(nameof(Login_WithValidCredentials_ReturnsToken));
        await service.RegisterAsync(new RegisterDto("John", "john@test.com", "password123"));

        var result = await service.LoginAsync(new LoginDto("john@test.com", "password123"));

        Assert.NotNull(result);
        Assert.Equal("fake-token", result.Token);
    }

    [Fact]
    public async Task Login_WithWrongPassword_ReturnsNull()
    {
        var service = CreateService(nameof(Login_WithWrongPassword_ReturnsNull));
        await service.RegisterAsync(new RegisterDto("John", "john@test.com", "password123"));

        var result = await service.LoginAsync(new LoginDto("john@test.com", "wrongpassword"));

        Assert.Null(result);
    }

    [Fact]
    public async Task Login_WithNonExistentEmail_ReturnsNull()
    {
        var service = CreateService(nameof(Login_WithNonExistentEmail_ReturnsNull));

        var result = await service.LoginAsync(new LoginDto("nobody@test.com", "password123"));

        Assert.Null(result);
    }
}
