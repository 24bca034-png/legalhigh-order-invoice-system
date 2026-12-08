import { Prisma } from '@prisma/client';

/**
 * Returns Indian financial year string, e.g. "2026-27" for Apr 2026 - Mar 2027.
 */
export function getFinancialYear(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1-12
  const startYear = month >= 4 ? year : year - 1;
  const endYearShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endYearShort}`;
}

/**
 * Generates a unique, sequential invoice number inside a Prisma transaction.
 * Format: LH/2026-27/0001
 * Uses row-level locking via upsert/update inside the transaction so concurrent
 * requests never receive duplicate numbers.
 */
export async function generateNextInvoiceNumber(
  tx: Prisma.TransactionClient,
  date: Date = new Date()
): Promise<string> {
  const fy = getFinancialYear(date);

  const seq = await tx.invoiceSequence.upsert({
    where: { financialYear: fy },
    create: { financialYear: fy, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });

  const padded = String(seq.lastNumber).padStart(4, '0');
  return `LH/${fy}/${padded}`;
}

/**
 * Generates a unique order number, e.g. ORD-20261207-4821
 */
export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `ORD-${y}${m}${d}-${rand}`;
}
