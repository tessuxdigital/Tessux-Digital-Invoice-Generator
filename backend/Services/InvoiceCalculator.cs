using TessuxInvoice.Api.Models;

namespace TessuxInvoice.Api.Services;

public static class InvoiceCalculator
{
    public static decimal ComputeGrandTotal(Invoice invoice)
    {
        decimal grossSubtotal = 0m;
        decimal lineDiscountTotal = 0m;

        foreach (var item in invoice.Items)
        {
            var qty = item.Qty <= 0m ? 1m : item.Qty;
            var rate = item.Rate < 0m ? 0m : item.Rate;
            var disc = Math.Clamp(item.Discount, 0m, 100m);

            var baseAmt = qty * rate;
            var itemDisc = baseAmt * (disc / 100m);
            grossSubtotal += baseAmt;
            lineDiscountTotal += itemDisc;
        }

        var netLineSubtotal = Math.Max(0m, grossSubtotal - lineDiscountTotal);
        decimal overallDisc = 0m;
        if (invoice.OverallDiscountValue > 0m)
        {
            overallDisc = invoice.OverallDiscountType == "percent"
                ? netLineSubtotal * (invoice.OverallDiscountValue / 100m)
                : Math.Min(invoice.OverallDiscountValue, netLineSubtotal);
        }

        var taxableAmount = Math.Max(0m, grossSubtotal - (lineDiscountTotal + overallDisc));
        decimal taxTotal = 0m;

        if (invoice.EnableGst)
        {
            if (invoice.TaxType == "gst-intra" || invoice.TaxType == "gst-inter")
            {
                taxTotal = taxableAmount * (invoice.GstRate / 100m);
            }
        }
        if (invoice.TaxType == "flat")
        {
            taxTotal = taxableAmount * (invoice.FlatTaxRate / 100m);
        }

        var rawTotal = taxableAmount + taxTotal + Math.Max(0m, invoice.Shipping);
        return invoice.RoundOff ? Math.Round(rawTotal, 0, MidpointRounding.AwayFromZero) : Math.Round(rawTotal, 2);
    }
}
