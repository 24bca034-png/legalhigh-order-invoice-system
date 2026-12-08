import PDFDocument from 'pdfkit';
import { Invoice, InvoiceItem } from '@prisma/client';

type InvoiceWithItems = Invoice & { items: InvoiceItem[] };

export function generateInvoicePdf(invoice: InvoiceWithItems): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 45 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const navy = '#142B4A';
    const gold = '#C6A15B';
    const muted = '#4B5563';
    const border = '#D1D5DB';

    // Header Banner
    doc.rect(45, 45, 505, 68).fill(navy);
    doc
      .fillColor('#FFFFFF')
      .fontSize(20)
      .font('Helvetica-Bold')
      .text(invoice.companyName.toUpperCase(), 60, 58);
    doc
      .fillColor(gold)
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('TAX INVOICE (GST COMPLIANT)', 60, 84);

    doc
      .fillColor('#FFFFFF')
      .fontSize(10)
      .font('Helvetica')
      .text(`Invoice No: ${invoice.invoiceNumber}`, 360, 60, { align: 'right', width: 175 })
      .text(
        `Date: ${new Date(invoice.invoiceDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })}`,
        360,
        76,
        { align: 'right', width: 175 }
      )
      .text(`Status: ${invoice.paymentStatus}`, 360, 92, { align: 'right', width: 175 });

    // Supplier & Customer Details
    let y = 132;
    doc.fillColor(navy).fontSize(10).font('Helvetica-Bold').text('SUPPLIER DETAILS', 45, y);
    doc.text('BILL TO', 310, y);

    y += 16;
    doc.fillColor(muted).fontSize(9).font('Helvetica');
    doc.text(invoice.companyName, 45, y, { width: 240 });
    doc.text(`GSTIN: ${invoice.companyGstin}`, 45, doc.y + 2);
    doc.text(`State Code: ${invoice.companyStateCode}`, 45, doc.y + 2);
    doc.text(invoice.companyAddress, 45, doc.y + 2, { width: 240 });

    const leftBottom = doc.y;

    doc.text(invoice.customerName, 310, y, { width: 240 });
    if (invoice.customerCompany) {
      doc.text(invoice.customerCompany, 310, doc.y + 2, { width: 240 });
    }
    doc.text(invoice.customerAddress, 310, doc.y + 2, { width: 240 });
    doc.text(
      `${invoice.customerState} (Code: ${invoice.customerStateCode}) - ${invoice.customerPinCode}`,
      310,
      doc.y + 2,
      { width: 240 }
    );
    if (invoice.customerGstin) {
      doc.text(`Customer GSTIN: ${invoice.customerGstin}`, 310, doc.y + 2);
    }

    y = Math.max(leftBottom, doc.y) + 20;

    // Table Header
    doc.rect(45, y, 505, 24).fill('#F3F4F6');
    doc.fillColor(navy).fontSize(8.5).font('Helvetica-Bold');
    doc.text('#', 52, y + 7, { width: 20 });
    doc.text('Service Description', 74, y + 7, { width: 170 });
    doc.text('SAC', 248, y + 7, { width: 42 });
    doc.text('Qty', 292, y + 7, { width: 28, align: 'right' });
    doc.text('Rate (INR)', 324, y + 7, { width: 65, align: 'right' });
    doc.text('GST %', 394, y + 7, { width: 42, align: 'right' });
    doc.text('Taxable', 440, y + 7, { width: 52, align: 'right' });
    doc.text('Total', 496, y + 7, { width: 50, align: 'right' });

    y += 28;
    doc.font('Helvetica').fontSize(8.5).fillColor('#111827');

    invoice.items.forEach((item, idx) => {
      if (y > 680) {
        doc.addPage();
        y = 50;
      }
      doc.text(String(idx + 1), 52, y, { width: 20 });
      doc.text(item.serviceName, 74, y, { width: 170 });
      doc.text(item.sacCode, 248, y, { width: 42 });
      doc.text(String(item.quantity), 292, y, { width: 28, align: 'right' });
      doc.text(Number(item.unitPrice).toFixed(2), 324, y, { width: 65, align: 'right' });
      doc.text(`${Number(item.gstRate).toFixed(0)}%`, 394, y, { width: 42, align: 'right' });
      doc.text(Number(item.taxableAmt).toFixed(2), 440, y, { width: 52, align: 'right' });
      doc.text(Number(item.totalAmt).toFixed(2), 496, y, { width: 50, align: 'right' });

      y += 22;
      doc.moveTo(45, y - 4).lineTo(550, y - 4).strokeColor(border).lineWidth(0.5).stroke();
    });

    // Totals Box
    y += 12;
    const summaryX = 340;
    const valX = 460;
    const addSummaryRow = (label: string, value: string, bold = false) => {
      doc
        .font(bold ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(bold ? 10 : 9)
        .fillColor(bold ? navy : '#111827')
        .text(label, summaryX, y, { width: 115 })
        .text(`INR ${value}`, valX, y, { width: 90, align: 'right' });
      y += 16;
    };

    addSummaryRow('Taxable Amount:', Number(invoice.taxableTotal).toFixed(2));
    if (invoice.isInterState) {
      addSummaryRow('IGST:', Number(invoice.igstTotal).toFixed(2));
    } else {
      addSummaryRow('CGST:', Number(invoice.cgstTotal).toFixed(2));
      addSummaryRow('SGST:', Number(invoice.sgstTotal).toFixed(2));
    }
    addSummaryRow('Total GST:', Number(invoice.gstTotal).toFixed(2));
    doc.moveTo(summaryX, y - 2).lineTo(550, y - 2).strokeColor(navy).lineWidth(1).stroke();
    y += 4;
    addSummaryRow('Grand Total:', Number(invoice.grandTotal).toFixed(2), true);

    // Footer
    doc
      .fontSize(8)
      .font('Helvetica')
      .fillColor(muted)
      .text(
        'This is a computer-generated GST tax invoice issued by Legalhigh Corporate Law LLP. No physical signature is required.',
        45,
        760,
        { align: 'center', width: 505 }
      );

    doc.end();
  });
}
