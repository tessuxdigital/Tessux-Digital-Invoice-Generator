using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TessuxInvoice.Api.Data;
using TessuxInvoice.Api.Dtos;
using TessuxInvoice.Api.Services;

namespace TessuxInvoice.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly JwtTokenService _jwt;

    public AuthController(AppDbContext db, JwtTokenService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest req)
    {
        var username = string.IsNullOrWhiteSpace(req.Username)
            ? "admin"
            : req.Username.Trim().ToLowerInvariant();
        var password = (req.Password ?? string.Empty).Trim();

        if (string.IsNullOrEmpty(password))
            return BadRequest(new { message = "Admin password is required." });

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username.ToLower() == username)
                   ?? await _db.Users.FirstOrDefaultAsync();
        if (user == null || !PasswordHasher.Verify(password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Incorrect admin password." });
        }

        var (token, expiresAt) = _jwt.CreateToken(user, req.Remember);
        return Ok(new LoginResponse(token, expiresAt, user.Username, user.AutoLockMinutes));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId))
            return Unauthorized();

        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null) return Unauthorized();

        var invoiceCount = await _db.Invoices.CountAsync();
        return Ok(new
        {
            username = user.Username,
            autoLockMinutes = user.AutoLockMinutes,
            invoiceCount
        });
    }

    [HttpPut("credentials")]
    [Authorize]
    public async Task<IActionResult> UpdateCredentials([FromBody] UpdateCredentialsRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId))
            return Unauthorized();

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null) return Unauthorized();

        if (!string.IsNullOrWhiteSpace(req.NewPassword))
        {
            if (string.IsNullOrWhiteSpace(req.CurrentPassword) || !PasswordHasher.Verify(req.CurrentPassword.Trim(), user.PasswordHash))
                return BadRequest(new { message = "Current password is incorrect." });

            if (req.NewPassword.Trim().Length < 4)
                return BadRequest(new { message = "New password must be at least 4 characters." });

            user.PasswordHash = PasswordHasher.Hash(req.NewPassword.Trim());
        }

        if (!string.IsNullOrWhiteSpace(req.Username))
        {
            user.Username = req.Username.Trim();
        }

        if (req.AutoLockMinutes.HasValue && req.AutoLockMinutes.Value >= 0)
        {
            user.AutoLockMinutes = req.AutoLockMinutes.Value;
        }

        user.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync();

        var (token, expiresAt) = _jwt.CreateToken(user, true);
        return Ok(new
        {
            message = "Security settings updated in PostgreSQL.",
            username = user.Username,
            autoLockMinutes = user.AutoLockMinutes,
            token,
            expiresAt
        });
    }
}
