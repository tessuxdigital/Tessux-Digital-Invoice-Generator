using Microsoft.EntityFrameworkCore;
using TessuxInvoice.Api.Data;
using TessuxInvoice.Api.Models;

namespace TessuxInvoice.Api.Services;

public static class DbInitializer
{
    public static async Task InitializeAsync(AppDbContext db, ILogger logger)
    {
        await db.Database.EnsureCreatedAsync();

        // Ensure onboarding tables also exist when upgrading an existing PostgreSQL database
        await db.Database.ExecuteSqlRawAsync(@"
            CREATE TABLE IF NOT EXISTS onboarding_documents (
                id UUID PRIMARY KEY,
                form_type VARCHAR(50) NOT NULL,
                form_code VARCHAR(20) NOT NULL DEFAULT '01',
                title VARCHAR(150) NOT NULL DEFAULT '',
                reference_number VARCHAR(80) NOT NULL DEFAULT '',
                client_name VARCHAR(200) NOT NULL DEFAULT '',
                status VARCHAR(30) NOT NULL DEFAULT 'draft',
                payload_json TEXT NOT NULL DEFAULT '{}',
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            CREATE TABLE IF NOT EXISTS onboarding_pdfs (
                id UUID PRIMARY KEY,
                onboarding_document_id UUID NOT NULL UNIQUE REFERENCES onboarding_documents(id) ON DELETE CASCADE,
                file_name VARCHAR(255) NOT NULL,
                content_type VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
                pdf_bytes BYTEA NOT NULL,
                size_bytes BIGINT NOT NULL,
                sha256_checksum VARCHAR(64) NOT NULL DEFAULT '',
                generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            CREATE INDEX IF NOT EXISTS ix_onboarding_documents_form_type ON onboarding_documents(form_type);
            CREATE INDEX IF NOT EXISTS ix_onboarding_documents_updated_at ON onboarding_documents(updated_at DESC);
        ");

        if (!await db.Users.AnyAsync())
        {
            db.Users.Add(new AppUser
            {
                Username = "admin",
                PasswordHash = PasswordHasher.Hash("Admin@87454786"),
                AutoLockMinutes = 30
            });
            logger.LogInformation("Seeded default admin user into PostgreSQL.");
        }

        var existingProfile = await db.CompanyProfiles.FirstOrDefaultAsync();
        if (existingProfile == null)
        {
            db.CompanyProfiles.Add(new CompanyProfile());
            logger.LogInformation("Seeded default Tessux Digital Private Limited profile into PostgreSQL.");
        }
        else if (existingProfile.Name == "TESSUX DIGITAL" && existingProfile.Address == "Plot 42, Digital Park, Cyber Hills")
        {
            existingProfile.Name = "TESSUX DIGITAL PRIVATE LIMITED";
            existingProfile.Address = "31, Triveni West, Kalapatti Road, Kalapatti";
            existingProfile.City = "Coimbatore";
            existingProfile.State = "Tamil Nadu";
            existingProfile.Zip = "641048";
            existingProfile.Phone = "+91 63832 58945";
            existingProfile.SignatoryTitle = "Founder & Director, Tessux Digital Private Limited";
            existingProfile.UpdatedAt = DateTimeOffset.UtcNow;
            logger.LogInformation("Upgraded default company profile to TESSUX DIGITAL PRIVATE LIMITED.");
        }

        await db.SaveChangesAsync();
    }
}
