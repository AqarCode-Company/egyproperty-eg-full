using EgyProperty.Api.Domain.Entities;
using EgyProperty.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EgyProperty.Api.Controllers;

[ApiController]
[Route("v1/leads")]
public sealed class LeadsController(AppDbContext db) : ControllerBase
{
    [Authorize]
    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var leads = await db.Leads.AsNoTracking().OrderByDescending(x => x.CreatedAt).ToListAsync(ct);
        return Ok(leads);
    }

    [HttpPost]
    public async Task<IActionResult> Submit([FromBody] Lead payload, CancellationToken ct)
    {
        payload.Id = Guid.NewGuid();
        payload.Status = "new";
        payload.CreatedAt = DateTimeOffset.UtcNow;
        db.Leads.Add(payload);
        await db.SaveChangesAsync(ct);
        return Created($"/v1/leads/{payload.Id}", payload);
    }

    [Authorize]
    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] LeadUpdateDto dto, CancellationToken ct)
    {
        var lead = await db.Leads.FindAsync([id], ct);
        if (lead is null) return NotFound();
        lead.Status = dto.Status;
        if (!string.IsNullOrWhiteSpace(dto.AssignedAdvisor)) lead.AssignedAdvisor = dto.AssignedAdvisor;
        if (dto.Notes is not null) lead.Notes = dto.Notes;
        await db.SaveChangesAsync(ct);
        return Ok(lead);
    }

    public sealed record LeadUpdateDto(string Status, string? AssignedAdvisor, string? Notes);
}
