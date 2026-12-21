import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Captures the live A4 invoice sheet DOM element cleanly at high DPI (scale 2)
 * and produces a crisp A4 PDF Blob ready for download and PostgreSQL bytea storage.
 */
export async function generateInvoicePdfBlob(invoiceElement, fileName = 'invoice.pdf') {
  if (!invoiceElement) {
    throw new Error('Invoice preview element is not mounted.');
  }

  // Clone element off-screen without zoom transform so capture is always 1:1 A4 width
  const clone = invoiceElement.cloneNode(true);
  clone.style.position = 'fixed';
  clone.style.left = '-10000px';
  clone.style.top = '0';
  clone.style.width = '794px';
  clone.style.minHeight = '1122px';
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.borderRadius = '0';
  clone.style.zIndex = '-1';
  document.body.appendChild(clone);

  try {
    // Wait for any images in clone to decode
    const imgs = Array.from(clone.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            })
      )
    );

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false
    });

    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    while (heightLeft > 2) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    const blob = pdf.output('blob');
    return { blob, fileName };
  } finally {
    document.body.removeChild(clone);
  }
}

export async function generateMultiPagePdfBlob(pageElements, fileName = 'document.pdf') {
  const validPages = (pageElements || []).filter(Boolean);
  if (validPages.length === 0) {
    throw new Error('Preview page elements are not mounted.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const pageWidth = 210;
  const pageHeight = 297;

  for (let i = 0; i < validPages.length; i++) {
    const el = validPages[i];
    const clone = el.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.left = '-10000px';
    clone.style.top = '0';
    clone.style.width = '794px';
    clone.style.minHeight = '1122px';
    clone.style.transform = 'none';
    clone.style.boxShadow = 'none';
    clone.style.borderRadius = '0';
    clone.style.zIndex = '-1';
    document.body.appendChild(clone);

    try {
      const imgs = Array.from(clone.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = resolve;
              })
        )
      );

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      if (i > 0) pdf.addPage();
      const imgHeight = Math.min(pageHeight, (canvas.height * pageWidth) / canvas.width);
      pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, imgHeight, undefined, 'FAST');
    } finally {
      document.body.removeChild(clone);
    }
  }

  const blob = pdf.output('blob');
  return { blob, fileName };
}

export function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
