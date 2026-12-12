using EgyProperty.Api.Domain.Entities;
using EgyProperty.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EgyProperty.Api.Controllers;

[ApiController]
[Route("v1/media")]
public sealed class MediaController(AppDbContext db, IConfiguration config, IWebHostEnvironment env) : ControllerBase
{
    private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg", "image/png", "image/webp", "image/avif"
    };

    private const long MaxBytes = 8 * 1024 * 1024; // 8 MB

    [Authorize(Roles = "admin,advisor,editor")]
    [HttpPost("upload")]
    [RequestSizeLimit(MaxBytes)]
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { title = "No file uploaded." });

        if (file.Length > MaxBytes)
            return BadRequest(new { title = "File exceeds 8 MB limit." });

        if (!AllowedContentTypes.Contains(file.ContentType))
            return BadRequest(new { title = "Only JPEG, PNG, WebP, and AVIF images are allowed." });

        var storageRoot = config["Media:StorageRoot"] ?? Path.Combine(env.ContentRootPath, "media");
        Directory.CreateDirectory(storageRoot);

        var id = Guid.NewGuid();
        var ext = Path.GetExtension(file.FileName);
        if (string.IsNullOrWhiteSpace(ext))
            ext = file.ContentType switch
            {
                "image/png" => ".png",
                "image/webp" => ".webp",
                "image/avif" => ".avif",
                _ => ".jpg"
            };

        var safeName = $"{id:N}{ext.ToLowerInvariant()}";
        var fullPath = Path.Combine(storageRoot, safeName);

        await using (var stream = System.IO.File.Create(fullPath))
        {
            await file.CopyToAsync(stream, ct);
        }

        var publicBase = (config["Media:PublicBaseUrl"] ?? "http://localhost:5000/media").TrimEnd('/');
        var publicUrl = $"{publicBase}/{safeName}";

        Guid? uploadedBy = null;
        var sub = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                  ?? User.FindFirst("sub")?.Value;
        if (Guid.TryParse(sub, out var uid)) uploadedBy = uid;

        var asset = new MediaAsset
        {
            Id = id,
            FileName = Path.GetFileName(file.FileName),
            ContentType = file.ContentType,
            SizeBytes = file.Length,
            StoragePath = fullPath,
            PublicUrl = publicUrl,
            UploadedByUserId = uploadedBy,
            CreatedAt = DateTimeOffset.UtcNow
        };

        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync(ct);

        return Created(publicUrl, new
        {
            asset.Id,
            asset.FileName,
            asset.ContentType,
            asset.SizeBytes,
            asset.PublicUrl,
            asset.CreatedAt
        });
    }
}
