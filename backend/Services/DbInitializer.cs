using Microsoft.EntityFrameworkCore;
using TessuxInvoice.Api.Data;
using TessuxInvoice.Api.Models;

namespace TessuxInvoice.Api.Services;

public static class DbInitializer
{
    public static async Task InitializeAsync(AppDbContext db, ILogger logger)
    {
        await db.Database.EnsureCreatedAsync();

        // Ensure ALL core tables exist even when upgrading a partial or pre-existing PostgreSQL database.
        // Execute via ADO.NET DbCommand directly so EF Core's ExecuteSqlRaw string.Format never chokes on '{}' JSON defaults.
        await db.Database.OpenConnectionAsync();
        await using (var cmd = db.Database.GetDbConnection().CreateCommand())
        {
            cmd.CommandText = @"
            CREATE TABLE IF NOT EXISTS app_users (
                id UUID PRIMARY KEY,
                username VARCHAR(100) NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                auto_lock_minutes INTEGER NOT NULL DEFAULT 30,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            CREATE TABLE IF NOT EXISTS company_profiles (
                id UUID PRIMARY KEY,
                name VARCHAR(200) NOT NULL DEFAULT 'TESSUX DIGITAL PRIVATE LIMITED',
                tagline VARCHAR(300) NOT NULL DEFAULT '',
                email VARCHAR(200) NOT NULL DEFAULT '',
                phone VARCHAR(50) NOT NULL DEFAULT '',
                website VARCHAR(200) NOT NULL DEFAULT '',
                address VARCHAR(300) NOT NULL DEFAULT '',
                city VARCHAR(100) NOT NULL DEFAULT '',
                state VARCHAR(100) NOT NULL DEFAULT '',
                zip VARCHAR(30) NOT NULL DEFAULT '',
                country VARCHAR(100) NOT NULL DEFAULT 'India',
                gstin VARCHAR(50) NOT NULL DEFAULT '',
                pan VARCHAR(50) NOT NULL DEFAULT '',
                logo TEXT NOT NULL DEFAULT '',
                bank_name VARCHAR(150) NOT NULL DEFAULT '',
                acc_name VARCHAR(150) NOT NULL DEFAULT '',
                acc_number VARCHAR(80) NOT NULL DEFAULT '',
                gpay_phone VARCHAR(40) NOT NULL DEFAULT '',
                ifsc VARCHAR(40) NOT NULL DEFAULT '',
                branch VARCHAR(120) NOT NULL DEFAULT '',
                swift VARCHAR(50) NOT NULL DEFAULT '',
                upi_id VARCHAR(100) NOT NULL DEFAULT '',
                qr_mode VARCHAR(30) NOT NULL DEFAULT 'official',
                qr_image TEXT NOT NULL DEFAULT '',
                signatory_name VARCHAR(150) NOT NULL DEFAULT '',
                signatory_title VARCHAR(150) NOT NULL DEFAULT '',
                notes TEXT NOT NULL DEFAULT '',
                terms TEXT NOT NULL DEFAULT '',
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            CREATE TABLE IF NOT EXISTS invoices (
                id UUID PRIMARY KEY,
                invoice_number VARCHAR(80) NOT NULL,
                template VARCHAR(40) NOT NULL DEFAULT 'tessux',
                accent VARCHAR(40) NOT NULL DEFAULT 'black',
                issue_date VARCHAR(20) NOT NULL DEFAULT '',
                due_date VARCHAR(20) NOT NULL DEFAULT '',
                currency VARCHAR(10) NOT NULL DEFAULT 'INR',
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                from_name VARCHAR(200) NOT NULL DEFAULT '',
                from_tagline VARCHAR(300) NOT NULL DEFAULT '',
                from_email VARCHAR(200) NOT NULL DEFAULT '',
                from_phone VARCHAR(50) NOT NULL DEFAULT '',
                from_website VARCHAR(200) NOT NULL DEFAULT '',
                from_address VARCHAR(300) NOT NULL DEFAULT '',
                from_city VARCHAR(100) NOT NULL DEFAULT '',
                from_state VARCHAR(100) NOT NULL DEFAULT '',
                from_zip VARCHAR(30) NOT NULL DEFAULT '',
                from_country VARCHAR(100) NOT NULL DEFAULT 'India',
                from_gstin VARCHAR(50) NOT NULL DEFAULT '',
                from_pan VARCHAR(50) NOT NULL DEFAULT '',
                from_logo TEXT NOT NULL DEFAULT '',
                client_name VARCHAR(150) NOT NULL DEFAULT '',
                client_company VARCHAR(200) NOT NULL DEFAULT '',
                client_email VARCHAR(200) NOT NULL DEFAULT '',
                client_phone VARCHAR(50) NOT NULL DEFAULT '',
                client_address VARCHAR(300) NOT NULL DEFAULT '',
                client_city VARCHAR(100) NOT NULL DEFAULT '',
                client_state VARCHAR(100) NOT NULL DEFAULT '',
                client_zip VARCHAR(30) NOT NULL DEFAULT '',
                client_country VARCHAR(100) NOT NULL DEFAULT 'India',
                client_gstin VARCHAR(50) NOT NULL DEFAULT '',
                place_of_supply VARCHAR(120) NOT NULL DEFAULT '',
                enable_gst BOOLEAN NOT NULL DEFAULT FALSE,
                enable_sac BOOLEAN NOT NULL DEFAULT FALSE,
                tax_type VARCHAR(30) NOT NULL DEFAULT 'none',
                gst_rate NUMERIC(10,2) NOT NULL DEFAULT 18,
                flat_tax_rate NUMERIC(10,2) NOT NULL DEFAULT 18,
                overall_discount_type VARCHAR(20) NOT NULL DEFAULT 'percent',
                overall_discount_value NUMERIC(18,2) NOT NULL DEFAULT 0,
                additional_fee_label VARCHAR(150) NOT NULL DEFAULT '',
                shipping NUMERIC(18,2) NOT NULL DEFAULT 0,
                round_off BOOLEAN NOT NULL DEFAULT TRUE,
                computed_total NUMERIC(18,2) NOT NULL DEFAULT 0,
                bank_name VARCHAR(150) NOT NULL DEFAULT '',
                acc_name VARCHAR(150) NOT NULL DEFAULT '',
                acc_number VARCHAR(80) NOT NULL DEFAULT '',
                gpay_phone VARCHAR(40) NOT NULL DEFAULT '',
                ifsc VARCHAR(40) NOT NULL DEFAULT '',
                branch VARCHAR(120) NOT NULL DEFAULT '',
                swift VARCHAR(50) NOT NULL DEFAULT '',
                upi_id VARCHAR(100) NOT NULL DEFAULT '',
                qr_mode VARCHAR(30) NOT NULL DEFAULT 'official',
                qr_image TEXT NOT NULL DEFAULT '',
                show_upi_qr BOOLEAN NOT NULL DEFAULT TRUE,
                notes TEXT NOT NULL DEFAULT '',
                terms TEXT NOT NULL DEFAULT '',
                signatory_name VARCHAR(150) NOT NULL DEFAULT '',
                signatory_title VARCHAR(150) NOT NULL DEFAULT '',
                sign_image TEXT NOT NULL DEFAULT '',
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            CREATE TABLE IF NOT EXISTS invoice_items (
                id UUID PRIMARY KEY,
                invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
                sort_order INTEGER NOT NULL DEFAULT 0,
                title VARCHAR(300) NOT NULL DEFAULT '',
                description TEXT NOT NULL DEFAULT '',
                sac VARCHAR(40) NOT NULL DEFAULT '998313',
                unit_type VARCHAR(30) NOT NULL DEFAULT 'none',
                qty NUMERIC(18,4) NOT NULL DEFAULT 1,
                rate NUMERIC(18,2) NOT NULL DEFAULT 0,
                discount NUMERIC(10,2) NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS invoice_pdfs (
                id UUID PRIMARY KEY,
                invoice_id UUID NOT NULL UNIQUE REFERENCES invoices(id) ON DELETE CASCADE,
                file_name VARCHAR(255) NOT NULL,
                content_type VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
                pdf_bytes BYTEA NOT NULL,
                size_bytes BIGINT NOT NULL,
                sha256_checksum VARCHAR(64) NOT NULL DEFAULT '',
                generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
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
            CREATE INDEX IF NOT EXISTS ix_invoices_invoice_number ON invoices(invoice_number);
            CREATE INDEX IF NOT EXISTS ix_invoices_status ON invoices(status);
            CREATE INDEX IF NOT EXISTS ix_invoices_updated_at ON invoices(updated_at DESC);
            CREATE INDEX IF NOT EXISTS ix_invoice_items_invoice_id_sort_order ON invoice_items(invoice_id, sort_order);
            CREATE INDEX IF NOT EXISTS ix_onboarding_documents_form_type ON onboarding_documents(form_type);
            CREATE INDEX IF NOT EXISTS ix_onboarding_documents_updated_at ON onboarding_documents(updated_at DESC);
            ";
            await cmd.ExecuteNonQueryAsync();
        }

        if (!await db.Users.AnyAsync())
        {
            logger.LogInformation("No users found in PostgreSQL. One-time admin setup is enabled on first visit.");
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
