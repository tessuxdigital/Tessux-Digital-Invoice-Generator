using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TessuxInvoice.Api.Models;

[Table("onboarding_documents")]
public class OnboardingDocument
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required]
    [MaxLength(50)]
    [Column("form_type")]
    public string FormType { get; set; } = "service-agreement";

    [MaxLength(20)]
    [Column("form_code")]
    public string FormCode { get; set; } = "01";

    [Required]
    [MaxLength(150)]
    [Column("title")]
    public string Title { get; set; } = "Service Agreement";

    [MaxLength(80)]
    [Column("reference_number")]
    public string ReferenceNumber { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("client_name")]
    public string ClientName { get; set; } = string.Empty;

    [MaxLength(30)]
    [Column("status")]
    public string Status { get; set; } = "draft";

    [Required]
    [Column("payload_json", TypeName = "text")]
    public string PayloadJson { get; set; } = "{}";

    [Column("created_at")]
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    [Column("updated_at")]
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;

    public OnboardingPdf? PdfDocument { get; set; }
}
