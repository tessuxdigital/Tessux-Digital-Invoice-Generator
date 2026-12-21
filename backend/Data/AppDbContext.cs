using Microsoft.EntityFrameworkCore;
using TessuxInvoice.Api.Models;

namespace TessuxInvoice.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<CompanyProfile> CompanyProfiles => Set<CompanyProfile>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();
    public DbSet<InvoicePdf> InvoicePdfs => Set<InvoicePdf>();
    public DbSet<OnboardingDocument> OnboardingDocuments => Set<OnboardingDocument>();
    public DbSet<OnboardingPdf> OnboardingPdfs => Set<OnboardingPdf>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(u => u.Username).IsUnique();
        });

        modelBuilder.Entity<Invoice>(entity =>
        {
            entity.HasIndex(i => i.InvoiceNumber);
            entity.HasIndex(i => i.Status);
            entity.HasIndex(i => i.UpdatedAt);

            entity.HasMany(i => i.Items)
                .WithOne(it => it.Invoice)
                .HasForeignKey(it => it.InvoiceId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(i => i.PdfDocument)
                .WithOne(p => p.Invoice)
                .HasForeignKey<InvoicePdf>(p => p.InvoiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<InvoiceItem>(entity =>
        {
            entity.HasIndex(it => new { it.InvoiceId, it.SortOrder });
        });

        modelBuilder.Entity<InvoicePdf>(entity =>
        {
            entity.HasIndex(p => p.InvoiceId).IsUnique();
        });

        modelBuilder.Entity<OnboardingDocument>(entity =>
        {
            entity.HasIndex(d => d.FormType);
            entity.HasIndex(d => d.UpdatedAt);

            entity.HasOne(d => d.PdfDocument)
                .WithOne(p => p.OnboardingDocument)
                .HasForeignKey<OnboardingPdf>(p => p.OnboardingDocumentId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<OnboardingPdf>(entity =>
        {
            entity.HasIndex(p => p.OnboardingDocumentId).IsUnique();
        });
    }
}
