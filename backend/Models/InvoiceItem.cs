using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TessuxInvoice.Api.Models;

[Table("invoice_items")]
public class InvoiceItem
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Column("invoice_id")]
    public Guid InvoiceId { get; set; }

    [ForeignKey(nameof(InvoiceId))]
    public Invoice? Invoice { get; set; }

    [Column("sort_order")]
    public int SortOrder { get; set; }

    [MaxLength(300)]
    [Column("title")]
    public string Title { get; set; } = string.Empty;

    [Column("description")]
    public string Desc { get; set; } = string.Empty;

    [MaxLength(40)]
    [Column("sac")]
    public string Sac { get; set; } = "998313";

    [MaxLength(30)]
    [Column("unit_type")]
    public string UnitType { get; set; } = "none";

    [Column("qty", TypeName = "numeric(18,4)")]
    public decimal Qty { get; set; } = 1m;

    [Column("rate", TypeName = "numeric(18,2)")]
    public decimal Rate { get; set; }

    [Column("discount", TypeName = "numeric(10,2)")]
    public decimal Discount { get; set; }
}
