using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TessuxInvoice.Api.Data;
using TessuxInvoice.Api.Dtos;
using TessuxInvoice.Api.Models;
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

    [HttpGet("setup-status")]
    [AllowAnonymous]
    public async Task<ActionResult<SetupStatusResponse>> SetupStatus()
    {
        var hasUser = await _db.Users.AnyAsync();
        return Ok(new SetupStatusResponse(!hasUser));
    }

    [HttpPost("setup")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Setup([FromBody] SetupRequest req)
    {
        if (await _db.Users.AnyAsync())
        {
            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "One-time setup has already been completed. Please sign in with your username and password."
            });
        }

        var username = (req.Username ?? string.Empty).Trim();
        var password = (req.Password ?? string.Empty).Trim();

        if (username.Length < 3)
            return BadRequest(new { message = "Username must be at least 3 characters." });

        if (password.Length < 6)
            return BadRequest(new { message = "Password must be at least 6 characters." });

        var user = new AppUser
        {
            Username = username,
            PasswordHash = PasswordHasher.Hash(password),
            AutoLockMinutes = 30
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var (token, expiresAt) = _jwt.CreateToken(user, req.Remember);
        return Ok(new LoginResponse(token, expiresAt, user.Username, user.AutoLockMinutes));
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest req)
    {
        if (!await _db.Users.AnyAsync())
        {
            return BadRequest(new { message = "No admin account configured yet. Complete one-time setup first." });
        }

        var username = (req.Username ?? string.Empty).Trim().ToLowerInvariant();
        var password = (req.Password ?? string.Empty).Trim();

        if (string.IsNullOrEmpty(username) || string.IsNullOrEmpty(password))
            return BadRequest(new { message = "Both username and password are required." });

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username.ToLower() == username);
        if (user == null || !PasswordHasher.Verify(password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid username or password." });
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

            if (req.NewPassword.Trim().Length < 6)
                return BadRequest(new { message = "New password must be at least 6 characters." });

            user.PasswordHash = PasswordHasher.Hash(req.NewPassword.Trim());
        }

        if (!string.IsNullOrWhiteSpace(req.Username))
        {
            var nextUser = req.Username.Trim();
            if (nextUser.Length < 3)
                return BadRequest(new { message = "Username must be at least 3 characters." });
            user.Username = nextUser;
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
