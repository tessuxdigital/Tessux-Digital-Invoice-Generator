using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using TessuxInvoice.Api.Models;

namespace TessuxInvoice.Api.Services;

public class JwtTokenService
{
    private readonly IConfiguration _config;

    public JwtTokenService(IConfiguration config)
    {
        _config = config;
    }

    public (string Token, DateTimeOffset ExpiresAt) CreateToken(AppUser user, bool remember)
    {
        var secret = _config["Jwt:Secret"] ?? "TessuxDigitalSuperSecretKeyForJwtAuth2026!ChangeInProd";
        var issuer = _config["Jwt:Issuer"] ?? "TessuxInvoice.Api";
        var audience = _config["Jwt:Audience"] ?? "TessuxInvoice.Client";
        var hours = remember ? 24 * 7 : int.TryParse(_config["Jwt:ExpiryHours"], out var h) ? h : 24;

        var expires = DateTimeOffset.UtcNow.AddHours(hours);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.UniqueName, user.Username),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username)
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expires.UtcDateTime,
            signingCredentials: creds);

        return (new JwtSecurityTokenHandler().WriteToken(token), expires);
    }
}
