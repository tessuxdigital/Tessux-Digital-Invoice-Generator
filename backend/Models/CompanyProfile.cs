using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TessuxInvoice.Api.Models;

[Table("company_profiles")]
public class CompanyProfile
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [MaxLength(200)]
    [Column("name")]
    public string Name { get; set; } = "TESSUX DIGITAL PRIVATE LIMITED";

    [MaxLength(300)]
    [Column("tagline")]
    public string Tagline { get; set; } = "Digital Marketing • Software & Web • Mobile Apps • Events";

    [MaxLength(200)]
    [Column("email")]
    public string Email { get; set; } = "contact@tessuxdigital.com";

    [MaxLength(50)]
    [Column("phone")]
    public string Phone { get; set; } = "+91 63832 58945";

    [MaxLength(200)]
    [Column("website")]
    public string Website { get; set; } = "www.tessuxdigital.com";

    [MaxLength(300)]
    [Column("address")]
    public string Address { get; set; } = "31, Triveni West, Kalapatti Road, Kalapatti";

    [MaxLength(100)]
    [Column("city")]
    public string City { get; set; } = "Coimbatore";

    [MaxLength(100)]
    [Column("state")]
    public string State { get; set; } = "Tamil Nadu";

    [MaxLength(30)]
    [Column("zip")]
    public string Zip { get; set; } = "641048";

    [MaxLength(100)]
    [Column("country")]
    public string Country { get; set; } = "India";

    [MaxLength(50)]
    [Column("gstin")]
    public string Gstin { get; set; } = string.Empty;

    [MaxLength(50)]
    [Column("pan")]
    public string Pan { get; set; } = string.Empty;

    [Column("logo")]
    public string Logo { get; set; } = string.Empty;

    [MaxLength(150)]
    [Column("bank_name")]
    public string BankName { get; set; } = "State Bank Of India";

    [MaxLength(150)]
    [Column("acc_name")]
    public string AccName { get; set; } = "Aditya A B";

    [MaxLength(80)]
    [Column("acc_number")]
    public string AccNumber { get; set; } = "40847230068";

    [MaxLength(40)]
    [Column("gpay_phone")]
    public string GpayPhone { get; set; } = "6383258945";

    [MaxLength(40)]
    [Column("ifsc")]
    public string Ifsc { get; set; } = string.Empty;

    [MaxLength(120)]
    [Column("branch")]
    public string Branch { get; set; } = string.Empty;

    [MaxLength(50)]
    [Column("swift")]
    public string Swift { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("upi_id")]
    public string UpiId { get; set; } = "6383258945@ybl";

    [MaxLength(30)]
    [Column("qr_mode")]
    public string QrMode { get; set; } = "official";

    [Column("qr_image")]
    public string QrImage { get; set; } = string.Empty;

    [MaxLength(150)]
    [Column("signatory_name")]
    public string SignatoryName { get; set; } = "Aditya A B";

    [MaxLength(150)]
    [Column("signatory_title")]
    public string SignatoryTitle { get; set; } = "Founder & Director, Tessux Digital Private Limited";

    [Column("notes")]
    public string Notes { get; set; } = "Thank you for partnering with TESSUX DIGITAL PRIVATE LIMITED! We are committed to delivering excellence across all project deliverables.";

    [Column("terms")]
    public string Terms { get; set; } = "1. Payment is due within 15 days of invoice date.\n2. Intellectual property and source code rights transfer to client upon full payment clearance.\n3. Third-party ad budgets / cloud infrastructure costs are billed directly to client accounts or funded in advance.";

    [Column("updated_at")]
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
}
