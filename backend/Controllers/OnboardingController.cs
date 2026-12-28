using System.Security.Cryptography;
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
public class OnboardingController : ControllerBase
{
    private readonly AppDbContext _db;

    public OnboardingController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<OnboardingDocumentSummaryDto>>> List(
        [FromQuery] string? formType = null,
        [FromQuery] string? search = null)
    {
        var rows = await _db.OnboardingDocuments
            .AsNoTracking()
            .OrderByDescending(d => d.UpdatedAt)
            .Select(d => new
            {
                d.Id,
                d.FormType,
                d.FormCode,
                d.Title,
                d.ReferenceNumber,
                d.ClientName,
                d.Status,
                d.UpdatedAt,
                HasPdf = d.PdfDocument != null,
                PdfFileName = d.PdfDocument != null ? d.PdfDocument.FileName : null,
                PdfSizeBytes = d.PdfDocument != null ? (long?)d.PdfDocument.SizeBytes : null,
                PdfGeneratedAt = d.PdfDocument != null ? (DateTimeOffset?)d.PdfDocument.GeneratedAt : null,
                d.PayloadJson
            })
            .ToListAsync();

        var list = rows.Select(r => new OnboardingDocumentSummaryDto(
            r.Id,
            r.FormType,
            r.FormCode,
            r.Title,
            r.ReferenceNumber,
            r.ClientName,
            r.Status,
            r.UpdatedAt,
            r.HasPdf,
            r.PdfFileName,
            r.PdfSizeBytes,
            r.PdfGeneratedAt,
            r.PayloadJson)).ToList();

        if (!string.IsNullOrWhiteSpace(formType) && !formType.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            list = list.Where(d => d.FormType.Equals(formType, StringComparison.OrdinalIgnoreCase)).ToList();
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            list = list.Where(d =>
                (d.Title ?? string.Empty).ToLowerInvariant().Contains(q) ||
                (d.ReferenceNumber ?? string.Empty).ToLowerInvariant().Contains(q) ||
                (d.ClientName ?? string.Empty).ToLowerInvariant().Contains(q)).ToList();
        }

        return Ok(list);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OnboardingDocumentDto>> GetById(Guid id)
    {
        var doc = await _db.OnboardingDocuments
            .AsNoTracking()
            .Include(d => d.PdfDocument)
            .FirstOrDefaultAsync(d => d.Id == id);

        if (doc == null) return NotFound();
        return Ok(MapToDto(doc));
    }

    private static string Trunc(string? value, int maxLen, string fallback = "")
    {
        var s = string.IsNullOrEmpty(value) ? fallback : value.Trim();
        return s.Length > maxLen ? s.Substring(0, maxLen) : s;
    }

    [HttpPost]
    public async Task<ActionResult<OnboardingDocumentDto>> Upsert([FromBody] UpsertOnboardingDocumentRequest req)
    {
        OnboardingDocument? existing = null;
        if (req.Id.HasValue && req.Id.Value != Guid.Empty)
        {
            existing = await _db.OnboardingDocuments
                .Include(d => d.PdfDocument)
                .FirstOrDefaultAsync(d => d.Id == req.Id.Value);
        }

        if (existing != null)
        {
            existing.FormType = Trunc(req.FormType, 50, existing.FormType);
            existing.FormCode = Trunc(req.FormCode, 20, existing.FormCode);
            existing.Title = Trunc(req.Title, 150, existing.Title);
            existing.ReferenceNumber = Trunc(req.ReferenceNumber, 80);
            existing.ClientName = Trunc(req.ClientName, 200);
            existing.Status = Trunc(string.IsNullOrWhiteSpace(req.Status) ? "draft" : req.Status, 30, "draft");
            existing.PayloadJson = string.IsNullOrWhiteSpace(req.PayloadJson) ? "{}" : req.PayloadJson;
            existing.UpdatedAt = DateTimeOffset.UtcNow;

            await _db.SaveChangesAsync();
            return Ok(MapToDto(existing));
        }

        var entity = new OnboardingDocument
        {
            Id = req.Id.HasValue && req.Id.Value != Guid.Empty ? req.Id.Value : Guid.NewGuid(),
            FormType = Trunc(req.FormType, 50, "service-agreement"),
            FormCode = Trunc(req.FormCode, 20, "01"),
            Title = Trunc(req.Title, 150, "Service Agreement"),
            ReferenceNumber = Trunc(req.ReferenceNumber, 80),
            ClientName = Trunc(req.ClientName, 200),
            Status = Trunc(string.IsNullOrWhiteSpace(req.Status) ? "draft" : req.Status, 30, "draft"),
            PayloadJson = string.IsNullOrWhiteSpace(req.PayloadJson) ? "{}" : req.PayloadJson,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        _db.OnboardingDocuments.Add(entity);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapToDto(entity));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var doc = await _db.OnboardingDocuments.FirstOrDefaultAsync(d => d.Id == id);
        if (doc == null) return NotFound();

        _db.OnboardingDocuments.Remove(doc);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{id:guid}/pdf")]
    [RequestSizeLimit(25_000_000)]
    public async Task<ActionResult<InvoicePdfMetaDto>> UploadPdf(Guid id, IFormFile? file)
    {
        var doc = await _db.OnboardingDocuments
            .Include(d => d.PdfDocument)
            .FirstOrDefaultAsync(d => d.Id == id);

        if (doc == null) return NotFound(new { message = "Onboarding document not found." });
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "PDF file is required." });

        using var ms = new MemoryStream();
        await file.CopyToAsync(ms);
        var bytes = ms.ToArray();

        if (bytes.Length < 4 || bytes[0] != 0x25 || bytes[1] != 0x50 || bytes[2] != 0x44 || bytes[3] != 0x46)
            return BadRequest(new { message = "Uploaded file is not a valid PDF document." });

        var checksum = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
        var safeFileName = string.IsNullOrWhiteSpace(file.FileName)
            ? $"{doc.FormType}-{doc.FormCode}.pdf"
            : Path.GetFileName(file.FileName);

        if (doc.PdfDocument == null)
        {
            doc.PdfDocument = new OnboardingPdf
            {
                OnboardingDocumentId = doc.Id,
                FileName = safeFileName,
                ContentType = "application/pdf",
                PdfBytes = bytes,
                SizeBytes = bytes.LongLength,
                Sha256Checksum = checksum,
                GeneratedAt = DateTimeOffset.UtcNow
            };
            _db.OnboardingPdfs.Add(doc.PdfDocument);
        }
        else
        {
            doc.PdfDocument.FileName = safeFileName;
            doc.PdfDocument.ContentType = "application/pdf";
            doc.PdfDocument.PdfBytes = bytes;
            doc.PdfDocument.SizeBytes = bytes.LongLength;
            doc.PdfDocument.Sha256Checksum = checksum;
            doc.PdfDocument.GeneratedAt = DateTimeOffset.UtcNow;
        }

        doc.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new InvoicePdfMetaDto(
            true,
            doc.PdfDocument.FileName,
            doc.PdfDocument.SizeBytes,
            doc.PdfDocument.Sha256Checksum,
            doc.PdfDocument.GeneratedAt));
    }

    [HttpGet("{id:guid}/pdf")]
    public async Task<IActionResult> DownloadPdf(Guid id, [FromQuery] bool download = false)
    {
        var pdf = await _db.OnboardingPdfs
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.OnboardingDocumentId == id);

        if (pdf == null || pdf.PdfBytes.Length == 0)
            return NotFound(new { message = "No PDF saved in database for this onboarding document yet." });

        if (download)
            return File(pdf.PdfBytes, pdf.ContentType, pdf.FileName);

        Response.Headers.ContentDisposition = $"inline; filename=\"{pdf.FileName}\"";
        return File(pdf.PdfBytes, pdf.ContentType);
    }

    private static OnboardingDocumentDto MapToDto(OnboardingDocument d) => new(
        d.Id,
        d.FormType,
        d.FormCode,
        d.Title,
        d.ReferenceNumber,
        d.ClientName,
        d.Status,
        d.PayloadJson,
        d.CreatedAt,
        d.UpdatedAt,
        new InvoicePdfMetaDto(
            d.PdfDocument != null,
            d.PdfDocument?.FileName,
            d.PdfDocument?.SizeBytes,
            d.PdfDocument?.Sha256Checksum,
            d.PdfDocument?.GeneratedAt));
}
