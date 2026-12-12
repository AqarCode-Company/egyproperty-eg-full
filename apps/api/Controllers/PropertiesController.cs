using EgyProperty.Api.Domain.Entities;
using EgyProperty.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EgyProperty.Api.Controllers;

[ApiController]
[Route("v1/properties")]
public sealed class PropertiesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] string? district,
        [FromQuery] string? type,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 24,
        CancellationToken ct = default)
    {
        var query = db.Properties.AsNoTracking().Include(x => x.Project).AsQueryable();

        if (!string.IsNullOrWhiteSpace(district) && district != "all")
            query = query.Where(x => x.District == district);

        if (!string.IsNullOrWhiteSpace(type) && type != "all")
            query = query.Where(x => x.Type == type);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(x =>
                EF.Functions.ILike(x.TitleEn, $"%{search}%") ||
                EF.Functions.ILike(x.TitleAr, $"%{search}%") ||
                EF.Functions.ILike(x.ReferenceCode, $"%{search}%"));

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.Featured)
            .ThenByDescending(x => x.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return Ok(new { items, totalCount, page, pageSize });
    }

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug, CancellationToken ct)
    {
        var property = await db.Properties
            .AsNoTracking()
            .Include(x => x.Project)
            .FirstOrDefaultAsync(x => x.Slug == slug, ct);

        return property is null ? NotFound() : Ok(property);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Property payload, CancellationToken ct)
    {
        payload.Id = Guid.NewGuid();
        payload.CreatedAt = DateTimeOffset.UtcNow;
        payload.UpdatedAt = DateTimeOffset.UtcNow;
        db.Properties.Add(payload);
        await db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetBySlug), new { slug = payload.Slug }, payload);
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var entity = await db.Properties.FindAsync([id], ct);
        if (entity is null) return NotFound();
        db.Properties.Remove(entity);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
