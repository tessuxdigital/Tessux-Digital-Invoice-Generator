using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TessuxInvoice.Api.Data;
using TessuxInvoice.Api.Dtos;
using TessuxInvoice.Api.Models;

namespace TessuxInvoice.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProfileController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<CompanyProfileDto>> Get()
    {
        var profile = await _db.CompanyProfiles.AsNoTracking().FirstOrDefaultAsync()
                      ?? new CompanyProfile();

        return Ok(MapToDto(profile));
    }

    [HttpPut]
    public async Task<ActionResult<CompanyProfileDto>> Update([FromBody] CompanyProfileDto dto)
    {
        var profile = await _db.CompanyProfiles.FirstOrDefaultAsync();
        if (profile == null)
        {
            profile = new CompanyProfile();
            _db.CompanyProfiles.Add(profile);
        }

        profile.Name = dto.Name ?? string.Empty;
        profile.Tagline = dto.Tagline ?? string.Empty;
        profile.Email = dto.Email ?? string.Empty;
        profile.Phone = dto.Phone ?? string.Empty;
        profile.Website = dto.Website ?? string.Empty;
        profile.Address = dto.Address ?? string.Empty;
        profile.City = dto.City ?? string.Empty;
        profile.State = dto.State ?? string.Empty;
        profile.Zip = dto.Zip ?? string.Empty;
        profile.Country = dto.Country ?? "India";
        profile.Gstin = dto.Gstin ?? string.Empty;
        profile.Pan = dto.Pan ?? string.Empty;
        profile.Logo = dto.Logo ?? string.Empty;
        profile.BankName = dto.BankName ?? string.Empty;
        profile.AccName = dto.AccName ?? string.Empty;
        profile.AccNumber = dto.AccNumber ?? string.Empty;
        profile.GpayPhone = dto.GpayPhone ?? string.Empty;
        profile.Ifsc = dto.Ifsc ?? string.Empty;
        profile.Branch = dto.Branch ?? string.Empty;
        profile.Swift = dto.Swift ?? string.Empty;
        profile.UpiId = dto.UpiId ?? string.Empty;
        profile.QrMode = dto.QrMode ?? "official";
        profile.QrImage = dto.QrImage ?? string.Empty;
        profile.SignatoryName = dto.SignatoryName ?? string.Empty;
        profile.SignatoryTitle = dto.SignatoryTitle ?? string.Empty;
        profile.Notes = dto.Notes ?? string.Empty;
        profile.Terms = dto.Terms ?? string.Empty;
        profile.UpdatedAt = DateTimeOffset.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapToDto(profile));
    }

    public static CompanyProfileDto MapToDto(CompanyProfile p) => new(
        p.Name, p.Tagline, p.Email, p.Phone, p.Website, p.Address, p.City, p.State,
        p.Zip, p.Country, p.Gstin, p.Pan, p.Logo, p.BankName, p.AccName, p.AccNumber,
        p.GpayPhone, p.Ifsc, p.Branch, p.Swift, p.UpiId, p.QrMode, p.QrImage,
        p.SignatoryName, p.SignatoryTitle, p.Notes, p.Terms);
}
