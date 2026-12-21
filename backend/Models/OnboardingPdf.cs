using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TessuxInvoice.Api.Models;

[Table("onboarding_pdfs")]
public class OnboardingPdf
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Column("onboarding_document_id")]
    public Guid OnboardingDocumentId { get; set; }

    [ForeignKey(nameof(OnboardingDocumentId))]
    public OnboardingDocument? OnboardingDocument { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("file_name")]
    public string FileName { get; set; } = "onboarding-form.pdf";

    [Required]
    [MaxLength(100)]
    [Column("content_type")]
    public string ContentType { get; set; } = "application/pdf";

    [Required]
    [Column("pdf_bytes", TypeName = "bytea")]
    public byte[] PdfBytes { get; set; } = Array.Empty<byte>();

    [Column("size_bytes")]
    public long SizeBytes { get; set; }

    [MaxLength(64)]
    [Column("sha256_checksum")]
    public string Sha256Checksum { get; set; } = string.Empty;

    [Column("generated_at")]
    public DateTimeOffset GeneratedAt { get; set; } = DateTimeOffset.UtcNow;
}
