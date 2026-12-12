using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using EgyProperty.Api.Domain.Entities;
using EgyProperty.Api.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace EgyProperty.Api.Controllers;

[ApiController]
[Route("v1/auth")]
public sealed class AuthController(AppDbContext db, IConfiguration config) : ControllerBase
{
    public sealed record LoginRequest(string Email, string Password);
    public sealed record LoginResponse(string AccessToken, string TokenType, int ExpiresInSeconds, UserDto User);
    public sealed record UserDto(Guid Id, string Email, string FullName, string Role);

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { title = "Email and password are required." });

        var user = await db.Users.AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == request.Email.Trim().ToLowerInvariant() && u.IsActive, ct);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Unauthorized(new { title = "Invalid email or password." });

        var expiresMinutes = int.TryParse(config["Jwt:ExpiresMinutes"], out var m) ? m : 480;
        var token = CreateToken(user, expiresMinutes);

        return Ok(new LoginResponse(
            token,
            "Bearer",
            expiresMinutes * 60,
            new UserDto(user.Id, user.Email, user.FullName, user.Role)));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(sub, out var userId))
            return Unauthorized();

        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId && u.IsActive, ct);
        if (user is null) return Unauthorized();

        return Ok(new UserDto(user.Id, user.Email, user.FullName, user.Role));
    }

    private string CreateToken(AppUser user, int expiresMinutes)
    {
        var key = config["Jwt:SigningKey"] ?? "CHANGE_ME_TO_A_LONG_RANDOM_STRING_AT_LEAST_32_CHARS";
        var issuer = config["Jwt:Issuer"] ?? "https://api.egyproperty.eg";
        var audience = config["Jwt:Audience"] ?? "egy-property-clients";

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiresMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
