using FreelanceTrack.API.DTOs;
using FreelanceTrack.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace FreelanceTrack.API.Controllers;

[Route("api/[controller]")]
public class InvoicesController : BaseController
{
    private readonly IInvoiceService _invoiceService;

    public InvoicesController(IInvoiceService invoiceService) => _invoiceService = invoiceService;

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _invoiceService.GetAllAsync(CurrentUserId));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _invoiceService.GetByIdAsync(id, CurrentUserId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateInvoiceDto dto)
    {
        var result = await _invoiceService.CreateAsync(dto, CurrentUserId);
        if (result is null) return BadRequest(new { message = "Project not found" });
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateInvoiceStatusDto dto)
    {
        var result = await _invoiceService.UpdateStatusAsync(id, dto, CurrentUserId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _invoiceService.DeleteAsync(id, CurrentUserId);
        return success ? NoContent() : NotFound();
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard() =>
        Ok(await _invoiceService.GetDashboardAsync(CurrentUserId));
}
