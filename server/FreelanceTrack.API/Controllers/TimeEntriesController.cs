using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace FreelanceTrack.API.Controllers;

[Route("api/[controller]")]
public class TimeEntriesController : BaseController
{
    private readonly ITimeEntryService _timeEntryService;

    public TimeEntriesController(ITimeEntryService timeEntryService) => _timeEntryService = timeEntryService;

    [HttpGet("by-project/{projectId}")]
    public async Task<IActionResult> GetByProject(int projectId) =>
        Ok(await _timeEntryService.GetByProjectAsync(projectId, CurrentUserId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTimeEntryDto dto)
    {
        var result = await _timeEntryService.CreateAsync(dto, CurrentUserId);
        if (result is null) return BadRequest(new { message = "Project not found" });
        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _timeEntryService.DeleteAsync(id, CurrentUserId);
        return success ? NoContent() : NotFound();
    }
}
