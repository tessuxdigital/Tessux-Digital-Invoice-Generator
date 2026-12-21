using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TessuxInvoice.Api.Models;

[Table("invoices")]
public class Invoice
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required]
    [MaxLength(80)]
    [Column("invoice_number")]
    public string InvoiceNumber { get; set; } = "TD-2026-001";

    [MaxLength(40)]
    [Column("template")]
    public string Template { get; set; } = "tessux";

    [MaxLength(40)]
    [Column("accent")]
    public string Accent { get; set; } = "black";

    [MaxLength(20)]
    [Column("issue_date")]
    public string IssueDate { get; set; } = string.Empty;

    [MaxLength(20)]
    [Column("due_date")]
    public string DueDate { get; set; } = string.Empty;

    [MaxLength(10)]
    [Column("currency")]
    public string Currency { get; set; } = "INR";

    [MaxLength(20)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    // From (Agency)
    [MaxLength(200)]
    [Column("from_name")]
    public string FromName { get; set; } = string.Empty;

    [MaxLength(300)]
    [Column("from_tagline")]
    public string FromTagline { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("from_email")]
    public string FromEmail { get; set; } = string.Empty;

    [MaxLength(50)]
    [Column("from_phone")]
    public string FromPhone { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("from_website")]
    public string FromWebsite { get; set; } = string.Empty;

    [MaxLength(300)]
    [Column("from_address")]
    public string FromAddress { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("from_city")]
    public string FromCity { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("from_state")]
    public string FromState { get; set; } = string.Empty;

    [MaxLength(30)]
    [Column("from_zip")]
    public string FromZip { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("from_country")]
    public string FromCountry { get; set; } = "India";

    [MaxLength(50)]
    [Column("from_gstin")]
    public string FromGstin { get; set; } = string.Empty;

    [MaxLength(50)]
    [Column("from_pan")]
    public string FromPan { get; set; } = string.Empty;

    [Column("from_logo")]
    public string FromLogo { get; set; } = string.Empty;

    // Billed To (Client)
    [MaxLength(150)]
    [Column("client_name")]
    public string ClientName { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("client_company")]
    public string ClientCompany { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("client_email")]
    public string ClientEmail { get; set; } = string.Empty;

    [MaxLength(50)]
    [Column("client_phone")]
    public string ClientPhone { get; set; } = string.Empty;

    [MaxLength(300)]
    [Column("client_address")]
    public string ClientAddress { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("client_city")]
    public string ClientCity { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("client_state")]
    public string ClientState { get; set; } = string.Empty;

    [MaxLength(30)]
    [Column("client_zip")]
    public string ClientZip { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("client_country")]
    public string ClientCountry { get; set; } = "India";

    [MaxLength(50)]
    [Column("client_gstin")]
    public string ClientGstin { get; set; } = string.Empty;

    [MaxLength(120)]
    [Column("place_of_supply")]
    public string PlaceOfSupply { get; set; } = string.Empty;

    // Tax & Calculation Options
    [Column("enable_gst")]
    public bool EnableGst { get; set; }

    [Column("enable_sac")]
    public bool EnableSac { get; set; }

    [MaxLength(30)]
    [Column("tax_type")]
    public string TaxType { get; set; } = "none";

    [Column("gst_rate", TypeName = "numeric(10,2)")]
    public decimal GstRate { get; set; } = 18m;

    [Column("flat_tax_rate", TypeName = "numeric(10,2)")]
    public decimal FlatTaxRate { get; set; } = 18m;

    [MaxLength(20)]
    [Column("overall_discount_type")]
    public string OverallDiscountType { get; set; } = "percent";

    [Column("overall_discount_value", TypeName = "numeric(18,2)")]
    public decimal OverallDiscountValue { get; set; }

    [MaxLength(150)]
    [Column("additional_fee_label")]
    public string AdditionalFeeLabel { get; set; } = "Cloud / Server / Ad Spend Fees";

    [Column("shipping", TypeName = "numeric(18,2)")]
    public decimal Shipping { get; set; }

    [Column("round_off")]
    public bool RoundOff { get; set; } = true;

    [Column("computed_total", TypeName = "numeric(18,2)")]
    public decimal ComputedTotal { get; set; }

    // Payment Details
    [MaxLength(150)]
    [Column("bank_name")]
    public string BankName { get; set; } = string.Empty;

    [MaxLength(150)]
    [Column("acc_name")]
    public string AccName { get; set; } = string.Empty;

    [MaxLength(80)]
    [Column("acc_number")]
    public string AccNumber { get; set; } = string.Empty;

    [MaxLength(40)]
    [Column("gpay_phone")]
    public string GpayPhone { get; set; } = string.Empty;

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
    public string UpiId { get; set; } = string.Empty;

    [MaxLength(30)]
    [Column("qr_mode")]
    public string QrMode { get; set; } = "official";

    [Column("qr_image")]
    public string QrImage { get; set; } = string.Empty;

    [Column("show_upi_qr")]
    public bool ShowUpiQr { get; set; } = true;

    // Footer & Signature
    [Column("notes")]
    public string Notes { get; set; } = string.Empty;

    [Column("terms")]
    public string Terms { get; set; } = string.Empty;

    [MaxLength(150)]
    [Column("signatory_name")]
    public string SignatoryName { get; set; } = string.Empty;

    [MaxLength(150)]
    [Column("signatory_title")]
    public string SignatoryTitle { get; set; } = string.Empty;

    [Column("sign_image")]
    public string SignImage { get; set; } = string.Empty;

    [Column("created_at")]
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    [Column("updated_at")]
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;

    // Relations
    public List<InvoiceItem> Items { get; set; } = new();
    public InvoicePdf? PdfDocument { get; set; }
}
