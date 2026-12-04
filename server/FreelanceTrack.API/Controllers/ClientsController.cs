using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace FreelanceTrack.API.Controllers;

[Route("api/[controller]")]
public class ClientsController : BaseController
{
    private readonly IClientService _clientService;

    public ClientsController(IClientService clientService) => _clientService = clientService;

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _clientService.GetAllAsync(CurrentUserId));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _clientService.GetByIdAsync(id, CurrentUserId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateClientDto dto)
    {
        var result = await _clientService.CreateAsync(dto, CurrentUserId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateClientDto dto)
    {
        var result = await _clientService.UpdateAsync(id, dto, CurrentUserId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _clientService.DeleteAsync(id, CurrentUserId);
        return success ? NoContent() : NotFound();
    }
}
