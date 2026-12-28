using System.Security.Cryptography;
using System.Text.RegularExpressions;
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
[Authorize]
public class InvoicesController : ControllerBase
{
    private readonly AppDbContext _db;

    public InvoicesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<InvoiceSummaryDto>>> List(
        [FromQuery] string? search = null,
        [FromQuery] string? status = null)
    {
        var rows = await _db.Invoices
            .AsNoTracking()
            .OrderByDescending(i => i.UpdatedAt)
            .Select(i => new
            {
                i.Id,
                i.InvoiceNumber,
                i.Status,
                i.Currency,
                i.IssueDate,
                i.DueDate,
                i.ClientName,
                i.ClientCompany,
                i.ComputedTotal,
                ItemCount = i.Items.Count,
                i.UpdatedAt,
                HasPdf = i.PdfDocument != null,
                PdfFileName = i.PdfDocument != null ? i.PdfDocument.FileName : null,
                PdfSizeBytes = i.PdfDocument != null ? (long?)i.PdfDocument.SizeBytes : null,
                PdfGeneratedAt = i.PdfDocument != null ? (DateTimeOffset?)i.PdfDocument.GeneratedAt : null
            })
            .ToListAsync();

        var list = rows.Select(r => new InvoiceSummaryDto(
            r.Id,
            r.InvoiceNumber,
            r.Status,
            r.Currency,
            r.IssueDate,
            r.DueDate,
            r.ClientName,
            r.ClientCompany,
            r.ComputedTotal,
            r.ItemCount,
            r.UpdatedAt,
            r.HasPdf,
            r.PdfFileName,
            r.PdfSizeBytes,
            r.PdfGeneratedAt)).ToList();

        if (!string.IsNullOrWhiteSpace(status) && !status.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            var today = DateTime.UtcNow.ToString("yyyy-MM-dd");
            list = list.Where(inv =>
            {
                var st = (inv.Status ?? "draft").ToLowerInvariant();
                if (status.Equals("overdue", StringComparison.OrdinalIgnoreCase))
                {
                    return st == "overdue" || (st == "pending" && !string.IsNullOrEmpty(inv.DueDate) && string.CompareOrdinal(inv.DueDate, today) < 0);
                }
                return st.Equals(status, StringComparison.OrdinalIgnoreCase);
            }).ToList();
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            list = list.Where(inv =>
                (inv.InvoiceNumber ?? string.Empty).ToLowerInvariant().Contains(q) ||
                (inv.ClientName ?? string.Empty).ToLowerInvariant().Contains(q) ||
                (inv.ClientCompany ?? string.Empty).ToLowerInvariant().Contains(q)).ToList();
        }

        return Ok(list);
    }

    [HttpGet("next-number")]
    public async Task<IActionResult> GetNextNumber()
    {
        var numbers = await _db.Invoices.AsNoTracking().Select(i => i.InvoiceNumber).ToListAsync();
        var next = ComputeNextInvoiceNumber(numbers);
        return Ok(new { invoiceNumber = next });
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<InvoiceDto>> GetById(Guid id)
    {
        var inv = await _db.Invoices
            .AsNoTracking()
            .Include(i => i.Items.OrderBy(it => it.SortOrder))
            .Include(i => i.PdfDocument)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (inv == null) return NotFound();
        return Ok(MapToDto(inv));
    }

    [HttpPost]
    public async Task<ActionResult<InvoiceDto>> CreateOrUpsert([FromBody] UpsertInvoiceRequest req)
    {
        Invoice? existing = null;
        if (req.Id.HasValue && req.Id.Value != Guid.Empty)
        {
            existing = await _db.Invoices
                .Include(i => i.Items)
                .Include(i => i.PdfDocument)
                .FirstOrDefaultAsync(i => i.Id == req.Id.Value);
        }

        if (existing == null && !string.IsNullOrWhiteSpace(req.InvoiceNumber))
        {
            existing = await _db.Invoices
                .Include(i => i.Items)
                .Include(i => i.PdfDocument)
                .FirstOrDefaultAsync(i => i.InvoiceNumber == req.InvoiceNumber);
        }

        if (existing != null)
        {
            ApplyRequestToEntity(existing, req);
            await _db.SaveChangesAsync();
            return Ok(MapToDto(existing));
        }

        var entity = new Invoice
        {
            Id = req.Id.HasValue && req.Id.Value != Guid.Empty ? req.Id.Value : Guid.NewGuid(),
            CreatedAt = DateTimeOffset.UtcNow
        };
        ApplyRequestToEntity(entity, req);
        _db.Invoices.Add(entity);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapToDto(entity));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<InvoiceDto>> Update(Guid id, [FromBody] UpsertInvoiceRequest req)
    {
        var existing = await _db.Invoices
            .Include(i => i.Items)
            .Include(i => i.PdfDocument)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (existing == null) return NotFound();

        ApplyRequestToEntity(existing, req);
        await _db.SaveChangesAsync();
        return Ok(MapToDto(existing));
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateStatusRequest req)
    {
        var inv = await _db.Invoices.FirstOrDefaultAsync(i => i.Id == id);
        if (inv == null) return NotFound();

        inv.Status = (req.Status ?? "pending").Trim().ToLowerInvariant();
        inv.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { id = inv.Id, status = inv.Status, updatedAt = inv.UpdatedAt });
    }

    [HttpPost("{id:guid}/clone")]
    public async Task<ActionResult<InvoiceDto>> Clone(Guid id)
    {
        var source = await _db.Invoices
            .AsNoTracking()
            .Include(i => i.Items.OrderBy(it => it.SortOrder))
            .FirstOrDefaultAsync(i => i.Id == id);

        if (source == null) return NotFound();

        var numbers = await _db.Invoices.AsNoTracking().Select(i => i.InvoiceNumber).ToListAsync();
        var nextNum = ComputeNextInvoiceNumber(numbers);
        var today = DateTime.UtcNow.ToString("yyyy-MM-dd");
        var due = DateTime.UtcNow.AddDays(15).ToString("yyyy-MM-dd");

        var clone = new Invoice
        {
            Id = Guid.NewGuid(),
            InvoiceNumber = nextNum,
            Template = source.Template,
            Accent = source.Accent,
            IssueDate = today,
            DueDate = due,
            Currency = source.Currency,
            Status = "draft",
            FromName = source.FromName,
            FromTagline = source.FromTagline,
            FromEmail = source.FromEmail,
            FromPhone = source.FromPhone,
            FromWebsite = source.FromWebsite,
            FromAddress = source.FromAddress,
            FromCity = source.FromCity,
            FromState = source.FromState,
            FromZip = source.FromZip,
            FromCountry = source.FromCountry,
            FromGstin = source.FromGstin,
            FromPan = source.FromPan,
            FromLogo = source.FromLogo,
            ClientName = source.ClientName,
            ClientCompany = source.ClientCompany,
            ClientEmail = source.ClientEmail,
            ClientPhone = source.ClientPhone,
            ClientAddress = source.ClientAddress,
            ClientCity = source.ClientCity,
            ClientState = source.ClientState,
            ClientZip = source.ClientZip,
            ClientCountry = source.ClientCountry,
            ClientGstin = source.ClientGstin,
            PlaceOfSupply = source.PlaceOfSupply,
            EnableGst = source.EnableGst,
            EnableSac = source.EnableSac,
            TaxType = source.TaxType,
            GstRate = source.GstRate,
            FlatTaxRate = source.FlatTaxRate,
            OverallDiscountType = source.OverallDiscountType,
            OverallDiscountValue = source.OverallDiscountValue,
            AdditionalFeeLabel = source.AdditionalFeeLabel,
            Shipping = source.Shipping,
            RoundOff = source.RoundOff,
            ComputedTotal = source.ComputedTotal,
            BankName = source.BankName,
            AccName = source.AccName,
            AccNumber = source.AccNumber,
            GpayPhone = source.GpayPhone,
            Ifsc = source.Ifsc,
            Branch = source.Branch,
            Swift = source.Swift,
            UpiId = source.UpiId,
            QrMode = source.QrMode,
            QrImage = source.QrImage,
            ShowUpiQr = source.ShowUpiQr,
            Notes = source.Notes,
            Terms = source.Terms,
            SignatoryName = source.SignatoryName,
            SignatoryTitle = source.SignatoryTitle,
            SignImage = source.SignImage,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow,
            Items = source.Items.Select((it, idx) => new InvoiceItem
            {
                Id = Guid.NewGuid(),
                SortOrder = idx,
                Title = it.Title,
                Desc = it.Desc,
                Sac = it.Sac,
                UnitType = it.UnitType,
                Qty = it.Qty,
                Rate = it.Rate,
                Discount = it.Discount
            }).ToList()
        };

        _db.Invoices.Add(clone);
        await _db.SaveChangesAsync();

        return Ok(MapToDto(clone));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var inv = await _db.Invoices.FirstOrDefaultAsync(i => i.Id == id);
        if (inv == null) return NotFound();

        _db.Invoices.Remove(inv);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete]
    public async Task<IActionResult> ClearAll()
    {
        await _db.Invoices.ExecuteDeleteAsync();
        return NoContent();
    }

    // --- PDF BINARY STORAGE IN POSTGRESQL (bytea) ---

    [HttpPost("{id:guid}/pdf")]
    [RequestSizeLimit(25_000_000)]
    public async Task<ActionResult<InvoicePdfMetaDto>> UploadPdf(Guid id, IFormFile? file)
    {
        var inv = await _db.Invoices
            .Include(i => i.PdfDocument)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (inv == null) return NotFound(new { message = "Invoice not found." });
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "PDF file is required." });

        using var ms = new MemoryStream();
        await file.CopyToAsync(ms);
        var bytes = ms.ToArray();

        // Sanity check PDF header (%PDF)
        if (bytes.Length < 4 || bytes[0] != 0x25 || bytes[1] != 0x50 || bytes[2] != 0x44 || bytes[3] != 0x46)
            return BadRequest(new { message = "Uploaded file is not a valid PDF document." });

        var checksum = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
        var safeFileName = string.IsNullOrWhiteSpace(file.FileName)
            ? $"{SanitizeFileName(inv.InvoiceNumber)}.pdf"
            : Path.GetFileName(file.FileName);

        if (inv.PdfDocument == null)
        {
            inv.PdfDocument = new InvoicePdf
            {
                InvoiceId = inv.Id,
                FileName = safeFileName,
                ContentType = "application/pdf",
                PdfBytes = bytes,
                SizeBytes = bytes.LongLength,
                Sha256Checksum = checksum,
                GeneratedAt = DateTimeOffset.UtcNow
            };
            _db.InvoicePdfs.Add(inv.PdfDocument);
        }
        else
        {
            inv.PdfDocument.FileName = safeFileName;
            inv.PdfDocument.ContentType = "application/pdf";
            inv.PdfDocument.PdfBytes = bytes;
            inv.PdfDocument.SizeBytes = bytes.LongLength;
            inv.PdfDocument.Sha256Checksum = checksum;
            inv.PdfDocument.GeneratedAt = DateTimeOffset.UtcNow;
        }

        inv.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new InvoicePdfMetaDto(
            true,
            inv.PdfDocument.FileName,
            inv.PdfDocument.SizeBytes,
            inv.PdfDocument.Sha256Checksum,
            inv.PdfDocument.GeneratedAt));
    }

    [HttpGet("{id:guid}/pdf")]
    public async Task<IActionResult> DownloadPdf(Guid id, [FromQuery] bool download = false)
    {
        var pdf = await _db.InvoicePdfs
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.InvoiceId == id);

        if (pdf == null || pdf.PdfBytes.Length == 0)
            return NotFound(new { message = "No PDF saved in database for this invoice yet." });

        if (download)
        {
            return File(pdf.PdfBytes, pdf.ContentType, pdf.FileName);
        }

        Response.Headers.ContentDisposition = $"inline; filename=\"{pdf.FileName}\"";
        return File(pdf.PdfBytes, pdf.ContentType);
    }

    [HttpDelete("{id:guid}/pdf")]
    public async Task<IActionResult> DeletePdf(Guid id)
    {
        var pdf = await _db.InvoicePdfs.FirstOrDefaultAsync(p => p.InvoiceId == id);
        if (pdf == null) return NotFound();

        _db.InvoicePdfs.Remove(pdf);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // --- MAPPING & HELPERS ---

    private static string Trunc(string? value, int maxLen, string fallback = "")
    {
        var s = string.IsNullOrEmpty(value) ? fallback : value.Trim();
        return s.Length > maxLen ? s.Substring(0, maxLen) : s;
    }

    public static void ApplyRequestToEntity(Invoice entity, UpsertInvoiceRequest req)
    {
        entity.InvoiceNumber = Trunc(req.InvoiceNumber, 80, "TD-2026-001");
        entity.Template = Trunc(req.Template, 40, "tessux");
        entity.Accent = Trunc(req.Accent, 40, "black");
        entity.IssueDate = Trunc(req.IssueDate, 20);
        entity.DueDate = Trunc(req.DueDate, 20);
        entity.Currency = Trunc(req.Currency, 10, "INR");
        entity.Status = Trunc(req.Status, 20, "pending");

        entity.FromName = Trunc(req.FromName, 200);
        entity.FromTagline = Trunc(req.FromTagline, 300);
        entity.FromEmail = Trunc(req.FromEmail, 200);
        entity.FromPhone = Trunc(req.FromPhone, 50);
        entity.FromWebsite = Trunc(req.FromWebsite, 200);
        entity.FromAddress = Trunc(req.FromAddress, 300);
        entity.FromCity = Trunc(req.FromCity, 100);
        entity.FromState = Trunc(req.FromState, 100);
        entity.FromZip = Trunc(req.FromZip, 30);
        entity.FromCountry = Trunc(req.FromCountry, 100, "India");
        entity.FromGstin = Trunc(req.FromGstin, 50);
        entity.FromPan = Trunc(req.FromPan, 50);
        entity.FromLogo = req.FromLogo ?? string.Empty;

        entity.ClientName = Trunc(req.ClientName, 150);
        entity.ClientCompany = Trunc(req.ClientCompany, 200);
        entity.ClientEmail = Trunc(req.ClientEmail, 200);
        entity.ClientPhone = Trunc(req.ClientPhone, 50);
        entity.ClientAddress = Trunc(req.ClientAddress, 300);
        entity.ClientCity = Trunc(req.ClientCity, 100);
        entity.ClientState = Trunc(req.ClientState, 100);
        entity.ClientZip = Trunc(req.ClientZip, 30);
        entity.ClientCountry = Trunc(req.ClientCountry, 100, "India");
        entity.ClientGstin = Trunc(req.ClientGstin, 50);
        entity.PlaceOfSupply = Trunc(req.PlaceOfSupply, 120);

        entity.EnableGst = req.EnableGst;
        entity.EnableSac = req.EnableSac;
        entity.TaxType = Trunc(req.TaxType, 30, "none");
        entity.GstRate = req.GstRate;
        entity.FlatTaxRate = req.FlatTaxRate;
        entity.OverallDiscountType = Trunc(req.OverallDiscountType, 20, "percent");
        entity.OverallDiscountValue = req.OverallDiscountValue;
        entity.AdditionalFeeLabel = Trunc(req.AdditionalFeeLabel, 150);
        entity.Shipping = req.Shipping;
        entity.RoundOff = req.RoundOff;

        entity.BankName = Trunc(req.BankName, 150);
        entity.AccName = Trunc(req.AccName, 150);
        entity.AccNumber = Trunc(req.AccNumber, 80);
        entity.GpayPhone = Trunc(req.GpayPhone, 40);
        entity.Ifsc = Trunc(req.Ifsc, 40);
        entity.Branch = Trunc(req.Branch, 120);
        entity.Swift = Trunc(req.Swift, 50);
        entity.UpiId = Trunc(req.UpiId, 100);
        entity.QrMode = Trunc(req.QrMode, 30, "official");
        entity.QrImage = req.QrImage ?? string.Empty;
        entity.ShowUpiQr = req.ShowUpiQr;

        entity.Notes = req.Notes ?? string.Empty;
        entity.Terms = req.Terms ?? string.Empty;
        entity.SignatoryName = Trunc(req.SignatoryName, 150);
        entity.SignatoryTitle = Trunc(req.SignatoryTitle, 150);
        entity.SignImage = req.SignImage ?? string.Empty;

        entity.Items.Clear();
        if (req.Items != null)
        {
            for (int i = 0; i < req.Items.Count; i++)
            {
                var item = req.Items[i];
                entity.Items.Add(new InvoiceItem
                {
                    Id = Guid.NewGuid(),
                    InvoiceId = entity.Id,
                    SortOrder = i,
                    Title = Trunc(item.Title, 300),
                    Desc = item.Desc ?? string.Empty,
                    Sac = Trunc(item.Sac, 40, "998313"),
                    UnitType = Trunc(string.IsNullOrWhiteSpace(item.UnitType) ? "none" : item.UnitType, 30, "none"),
                    Qty = item.Qty <= 0 ? 1 : item.Qty,
                    Rate = item.Rate,
                    Discount = item.Discount
                });
            }
        }

        entity.ComputedTotal = InvoiceCalculator.ComputeGrandTotal(entity);
        entity.UpdatedAt = DateTimeOffset.UtcNow;
    }

    public static InvoiceDto MapToDto(Invoice inv) => new(
        inv.Id,
        inv.InvoiceNumber,
        inv.Template,
        inv.Accent,
        inv.IssueDate,
        inv.DueDate,
        inv.Currency,
        inv.Status,
        inv.FromName,
        inv.FromTagline,
        inv.FromEmail,
        inv.FromPhone,
        inv.FromWebsite,
        inv.FromAddress,
        inv.FromCity,
        inv.FromState,
        inv.FromZip,
        inv.FromCountry,
        inv.FromGstin,
        inv.FromPan,
        inv.FromLogo,
        inv.ClientName,
        inv.ClientCompany,
        inv.ClientEmail,
        inv.ClientPhone,
        inv.ClientAddress,
        inv.ClientCity,
        inv.ClientState,
        inv.ClientZip,
        inv.ClientCountry,
        inv.ClientGstin,
        inv.PlaceOfSupply,
        inv.EnableGst,
        inv.EnableSac,
        inv.TaxType,
        inv.GstRate,
        inv.FlatTaxRate,
        inv.OverallDiscountType,
        inv.OverallDiscountValue,
        inv.AdditionalFeeLabel,
        inv.Shipping,
        inv.RoundOff,
        inv.ComputedTotal,
        inv.BankName,
        inv.AccName,
        inv.AccNumber,
        inv.GpayPhone,
        inv.Ifsc,
        inv.Branch,
        inv.Swift,
        inv.UpiId,
        inv.QrMode,
        inv.QrImage,
        inv.ShowUpiQr,
        inv.Notes,
        inv.Terms,
        inv.SignatoryName,
        inv.SignatoryTitle,
        inv.SignImage,
        inv.CreatedAt,
        inv.UpdatedAt,
        inv.Items.OrderBy(x => x.SortOrder).Select(x => new InvoiceItemDto(
            x.Id, x.SortOrder, x.Title, x.Desc, x.Sac, x.UnitType, x.Qty, x.Rate, x.Discount)).ToList(),
        new InvoicePdfMetaDto(
            inv.PdfDocument != null,
            inv.PdfDocument?.FileName,
            inv.PdfDocument?.SizeBytes,
            inv.PdfDocument?.Sha256Checksum,
            inv.PdfDocument?.GeneratedAt));

    private static string ComputeNextInvoiceNumber(IEnumerable<string> numbers)
    {
        var maxNum = 0;
        foreach (var num in numbers)
        {
            var match = Regex.Match(num ?? string.Empty, @"\d+$");
            if (match.Success && int.TryParse(match.Value, out var n) && n > maxNum)
            {
                maxNum = n;
            }
        }
        return $"TD-{DateTime.UtcNow.Year}-{(maxNum + 1):D3}";
    }

    private static string SanitizeFileName(string name)
    {
        var invalid = Path.GetInvalidFileNameChars();
        var cleaned = new string((name ?? "invoice").Select(c => invalid.Contains(c) ? '-' : c).ToArray());
        return string.IsNullOrWhiteSpace(cleaned) ? "invoice" : cleaned;
    }
}
