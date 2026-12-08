import { Prisma } from '@prisma/client';

/**
 * Convert a numeric/string/Decimal rupee amount to integer paise.
 * Avoids floating-point arithmetic errors for all financial calculations.
 */
export function toPaise(amount: number | string | Prisma.Decimal): number {
  const str = typeof amount === 'object' ? amount.toString() : String(amount);
  const negative = str.startsWith('-');
  const clean = negative ? str.slice(1) : str;
  const [whole = '0', frac = ''] = clean.split('.');
  const paddedFrac = (frac + '00').slice(0, 2);
  const result = parseInt(whole, 10) * 100 + parseInt(paddedFrac, 10);
  return negative ? -result : result;
}

/**
 * Convert integer paise back to a 2-decimal string (e.g. "1250.50") for Prisma Decimal.
 */
export function fromPaise(paise: number): string {
  const negative = paise < 0;
  const abs = Math.abs(Math.round(paise));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${frac}`;
}

export interface LineTaxInput {
  unitPrice: number | string | Prisma.Decimal;
  quantity: number;
  gstRate: number | string | Prisma.Decimal;
  isInterState: boolean;
}

export interface LineTaxResult {
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  gstPaise: number;
  totalPaise: number;
  taxableAmt: string;
  cgstAmt: string;
  sgstAmt: string;
  igstAmt: string;
  gstAmt: string;
  totalAmt: string;
}

/**
 * Calculate line-level GST using integer paise arithmetic.
 * Intra-state: splits GST equally into CGST and SGST.
 * Inter-state: applies full GST as IGST.
 */
export function calculateLineTax(input: LineTaxInput): LineTaxResult {
  const unitPaise = toPaise(input.unitPrice);
  const taxablePaise = unitPaise * input.quantity;
  // gstRate is percentage e.g. 18.00 -> basis points = 1800
  const gstBasisPoints = toPaise(input.gstRate);

  // Total GST in paise = round(taxablePaise * gstBasisPoints / 10000)
  const gstPaise = Math.round((taxablePaise * gstBasisPoints) / 10000);

  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  if (input.isInterState) {
    igstPaise = gstPaise;
  } else {
    cgstPaise = Math.floor(gstPaise / 2);
    sgstPaise = gstPaise - cgstPaise;
  }

  const totalPaise = taxablePaise + gstPaise;

  return {
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    gstPaise,
    totalPaise,
    taxableAmt: fromPaise(taxablePaise),
    cgstAmt: fromPaise(cgstPaise),
    sgstAmt: fromPaise(sgstPaise),
    igstAmt: fromPaise(igstPaise),
    gstAmt: fromPaise(gstPaise),
    totalAmt: fromPaise(totalPaise),
  };
}
