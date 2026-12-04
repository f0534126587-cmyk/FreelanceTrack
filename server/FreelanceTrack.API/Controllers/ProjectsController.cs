using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace FreelanceTrack.API.Controllers;

[Route("api/[controller]")]
public class ProjectsController : BaseController
{
    private readonly IProjectService _projectService;

    public ProjectsController(IProjectService projectService) => _projectService = projectService;

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _projectService.GetAllAsync(CurrentUserId));

    [HttpGet("by-client/{clientId}")]
    public async Task<IActionResult> GetByClient(int clientId) =>
        Ok(await _projectService.GetByClientAsync(clientId, CurrentUserId));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _projectService.GetByIdAsync(id, CurrentUserId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProjectDto dto)
    {
        var result = await _projectService.CreateAsync(dto, CurrentUserId);
        if (result is null) return BadRequest(new { message = "Client not found" });
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateProjectDto dto)
    {
        var result = await _projectService.UpdateAsync(id, dto, CurrentUserId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _projectService.DeleteAsync(id, CurrentUserId);
        return success ? NoContent() : NotFound();
    }
}
