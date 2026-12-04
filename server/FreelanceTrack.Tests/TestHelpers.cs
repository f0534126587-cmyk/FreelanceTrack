using FreelanceTrack.API.Data;
using Microsoft.EntityFrameworkCore;

namespace FreelanceTrack.Tests;

public static class TestHelpers
{
    public static AppDbContext CreateInMemoryDb(string dbName)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(dbName)
            .Options;
        return new AppDbContext(options);
    }
}
