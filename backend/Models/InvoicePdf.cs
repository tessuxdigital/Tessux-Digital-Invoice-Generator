using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TessuxInvoice.Api.Models;

[Table("invoice_pdfs")]
public class InvoicePdf
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Column("invoice_id")]
    public Guid InvoiceId { get; set; }

    [ForeignKey(nameof(InvoiceId))]
    public Invoice? Invoice { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("file_name")]
    public string FileName { get; set; } = "invoice.pdf";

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
