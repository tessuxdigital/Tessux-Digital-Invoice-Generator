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
public class BackupController : ControllerBase
{
    private readonly AppDbContext _db;

    public BackupController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("export")]
    public async Task<IActionResult> Export()
    {
        var profile = await _db.CompanyProfiles.AsNoTracking().FirstOrDefaultAsync();
        var invoices = await _db.Invoices
            .AsNoTracking()
            .Include(i => i.Items)
            .Include(i => i.PdfDocument)
            .OrderByDescending(i => i.UpdatedAt)
            .ToListAsync();

        var payload = new
        {
            version = "2.0-postgres",
            companyProfile = profile != null ? ProfileController.MapToDto(profile) : null,
            history = invoices.Select(InvoicesController.MapToDto).ToList(),
            exportedAt = DateTimeOffset.UtcNow
        };

        return Ok(payload);
    }

    [HttpPost("import")]
    public async Task<IActionResult> Import([FromBody] BackupPayloadDto payload)
    {
        if (payload.CompanyProfile != null)
        {
            var profile = await _db.CompanyProfiles.FirstOrDefaultAsync();
            if (profile == null)
            {
                profile = new CompanyProfile();
                _db.CompanyProfiles.Add(profile);
            }
            var dto = payload.CompanyProfile;
            profile.Name = dto.Name ?? profile.Name;
            profile.Tagline = dto.Tagline ?? profile.Tagline;
            profile.Email = dto.Email ?? profile.Email;
            profile.Phone = dto.Phone ?? profile.Phone;
            profile.Website = dto.Website ?? profile.Website;
            profile.Address = dto.Address ?? profile.Address;
            profile.City = dto.City ?? profile.City;
            profile.State = dto.State ?? profile.State;
            profile.Zip = dto.Zip ?? profile.Zip;
            profile.Country = dto.Country ?? profile.Country;
            profile.Gstin = dto.Gstin ?? profile.Gstin;
            profile.Pan = dto.Pan ?? profile.Pan;
            profile.Logo = dto.Logo ?? profile.Logo;
            profile.BankName = dto.BankName ?? profile.BankName;
            profile.AccName = dto.AccName ?? profile.AccName;
            profile.AccNumber = dto.AccNumber ?? profile.AccNumber;
            profile.GpayPhone = dto.GpayPhone ?? profile.GpayPhone;
            profile.Ifsc = dto.Ifsc ?? profile.Ifsc;
            profile.Branch = dto.Branch ?? profile.Branch;
            profile.Swift = dto.Swift ?? profile.Swift;
            profile.UpiId = dto.UpiId ?? profile.UpiId;
            profile.QrMode = dto.QrMode ?? profile.QrMode;
            profile.QrImage = dto.QrImage ?? profile.QrImage;
            profile.SignatoryName = dto.SignatoryName ?? profile.SignatoryName;
            profile.SignatoryTitle = dto.SignatoryTitle ?? profile.SignatoryTitle;
            profile.Notes = dto.Notes ?? profile.Notes;
            profile.Terms = dto.Terms ?? profile.Terms;
            profile.UpdatedAt = DateTimeOffset.UtcNow;
        }

        int importedCount = 0;
        if (payload.History != null)
        {
            foreach (var itemReq in payload.History)
            {
                Invoice? existing = null;
                if (itemReq.Id.HasValue && itemReq.Id.Value != Guid.Empty)
                {
                    existing = await _db.Invoices.Include(i => i.Items).FirstOrDefaultAsync(i => i.Id == itemReq.Id.Value);
                }
                if (existing == null && !string.IsNullOrWhiteSpace(itemReq.InvoiceNumber))
                {
                    existing = await _db.Invoices.Include(i => i.Items).FirstOrDefaultAsync(i => i.InvoiceNumber == itemReq.InvoiceNumber);
                }

                if (existing != null)
                {
                    InvoicesController.ApplyRequestToEntity(existing, itemReq);
                }
                else
                {
                    var entity = new Invoice
                    {
                        Id = itemReq.Id.HasValue && itemReq.Id.Value != Guid.Empty ? itemReq.Id.Value : Guid.NewGuid(),
                        CreatedAt = DateTimeOffset.UtcNow
                    };
                    InvoicesController.ApplyRequestToEntity(entity, itemReq);
                    _db.Invoices.Add(entity);
                }
                importedCount++;
            }
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = $"Restored {importedCount} invoices into PostgreSQL.", importedCount });
    }
}
