import { PrismaClient, Role, OrderStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Legalhigh database...');

  const adminPasswordHash = await bcrypt.hash('Admin@Legalhigh2026', 12);
  const clientPasswordHash = await bcrypt.hash('Client@Legalhigh2026', 12);

  // 1. Admin Account
  const admin = await prisma.user.upsert({
    where: { email: 'admin@legalhigh.com' },
    update: {},
    create: {
      fullName: 'Arjun Mehta (Managing Partner)',
      email: 'admin@legalhigh.com',
      phone: '+91-98201-11223',
      companyName: 'Legalhigh Corporate Law LLP',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  // 2. Client Accounts
  const client1 = await prisma.user.upsert({
    where: { email: 'client@legalhigh.com' },
    update: {},
    create: {
      fullName: 'Priya Sharma',
      email: 'client@legalhigh.com',
      phone: '+91-98111-44556',
      companyName: 'Apex Tech Solutions Pvt Ltd',
      gstin: '27AABCA1234D1Z2',
      passwordHash: clientPasswordHash,
      role: Role.CLIENT,
      isActive: true,
    },
  });

  const client2 = await prisma.user.upsert({
    where: { email: 'corporate@acmecorp.in' },
    update: {},
    create: {
      fullName: 'Rohan Kulkarni',
      email: 'corporate@acmecorp.in',
      phone: '+91-99002-77889',
      companyName: 'Acme Manufacturing Ltd',
      gstin: '29AABCA5678E1Z9',
      passwordHash: clientPasswordHash,
      role: Role.CLIENT,
      isActive: true,
    },
  });

  // 3. Eight+ Sample Legal Services
  const servicesData = [
    {
      name: 'Private Limited Company Incorporation',
      category: 'Corporate Structuring',
      description:
        'End-to-end MCA incorporation including DSC, DIN, MOA/AOA drafting, PAN, TAN, and Certificate of Incorporation.',
      price: '18500.00',
      gstRate: '18.00',
      sacCode: '998211',
    },
    {
      name: 'Shareholders Agreement (SHA) Drafting',
      category: 'Corporate Structuring',
      description:
        'Comprehensive shareholders agreement covering vesting, anti-dilution, board rights, drag-along, and exit clauses.',
      price: '35000.00',
      gstRate: '18.00',
      sacCode: '998211',
    },
    {
      name: 'Commercial Contract Review & Redlining',
      category: 'Contracts & Advisory',
      description:
        'Detailed legal review, risk assessment, and redlining of SaaS, MSA, vendor, or enterprise commercial agreements.',
      price: '12000.00',
      gstRate: '18.00',
      sacCode: '998212',
    },
    {
      name: 'Trademark Registration & Prosecution',
      category: 'Intellectual Property',
      description:
        'Trademark availability search, class selection, TM-A filing, and initial examination report response.',
      price: '9500.00',
      gstRate: '18.00',
      sacCode: '998213',
    },
    {
      name: 'M&A Legal Due Diligence',
      category: 'Mergers & Acquisitions',
      description:
        'Comprehensive corporate, secretarial, employment, IP, and litigation due diligence report for target acquisitions.',
      price: '75000.00',
      gstRate: '18.00',
      sacCode: '998211',
    },
    {
      name: 'Employment & ESOP Policy Suite',
      category: 'Employment Law',
      description:
        'Drafting of executive employment agreements, NDA, POSH policy, and ESOP trust/plan documentation.',
      price: '28000.00',
      gstRate: '18.00',
      sacCode: '998212',
    },
    {
      name: 'Annual ROC & Secretarial Compliance',
      category: 'Regulatory & Compliance',
      description:
        'Annual filing of AOC-4, MGT-7, board meeting minutes, and statutory register maintenance for Pvt Ltd companies.',
      price: '15000.00',
      gstRate: '12.00',
      sacCode: '998214',
    },
    {
      name: 'Data Privacy & DPDP Act Compliance Audit',
      category: 'Technology & Privacy',
      description:
        'Gap assessment, privacy policy drafting, and consent framework implementation under India DPDP Act.',
      price: '42000.00',
      gstRate: '18.00',
      sacCode: '998212',
    },
    {
      name: 'Legal Notice & Dispute Advisory',
      category: 'Litigation & Dispute',
      description:
        'Drafting and issuance of formal legal notice for breach of contract, recovery, or IP infringement.',
      price: '8500.00',
      gstRate: '5.00',
      sacCode: '998215',
    },
  ];

  for (const svc of servicesData) {
    await prisma.service.upsert({
      where: { name: svc.name },
      update: {},
      create: svc,
    });
  }

  // 4. Sample Order & Invoice (if none exist)
  const existingOrder = await prisma.order.findFirst({
    where: { orderNumber: 'ORD-20261201-1001' },
  });

  if (!existingOrder) {
    const svc = await prisma.service.findUnique({
      where: { name: 'Commercial Contract Review & Redlining' },
    });

    if (svc) {
      const order = await prisma.order.create({
        data: {
          orderNumber: 'ORD-20261201-1001',
          userId: client1.id,
          status: OrderStatus.COMPLETED,
          paymentStatus: PaymentStatus.PAID,
          subtotal: '12000.00',
          cgstTotal: '1080.00',
          sgstTotal: '1080.00',
          igstTotal: '0.00',
          gstTotal: '2160.00',
          grandTotal: '14160.00',
          billingName: client1.fullName,
          billingCompany: client1.companyName,
          billingEmail: client1.email,
          billingPhone: client1.phone,
          billingAddress: '402, Sapphire Chambers, BKC',
          billingCity: 'Mumbai',
          billingState: 'Maharashtra',
          billingStateCode: '27',
          billingPinCode: '400051',
          billingGstin: client1.gstin,
          isInterState: false,
          items: {
            create: [
              {
                serviceId: svc.id,
                serviceName: svc.name,
                sacCode: svc.sacCode,
                description: svc.description,
                unitPrice: '12000.00',
                quantity: 1,
                gstRate: '18.00',
                taxableAmt: '12000.00',
                cgstAmt: '1080.00',
                sgstAmt: '1080.00',
                igstAmt: '0.00',
                totalAmt: '14160.00',
              },
            ],
          },
          statusHistory: {
            create: [
              {
                fromStatus: null,
                toStatus: OrderStatus.PENDING,
                note: 'Order placed by client',
                changedBy: client1.id,
              },
              {
                fromStatus: OrderStatus.PENDING,
                toStatus: OrderStatus.CONFIRMED,
                note: 'Payment confirmed',
                changedBy: client1.id,
              },
              {
                fromStatus: OrderStatus.CONFIRMED,
                toStatus: OrderStatus.COMPLETED,
                note: 'Contract review delivered',
                changedBy: admin.id,
              },
            ],
          },
          payments: {
            create: [
              {
                transactionId: 'TXN-SEED-1001',
                method: 'SIMULATED_ONLINE',
                amount: '14160.00',
                status: PaymentStatus.PAID,
              },
            ],
          },
        },
      });

      await prisma.invoiceSequence.upsert({
        where: { financialYear: '2026-27' },
        update: { lastNumber: 1 },
        create: { financialYear: '2026-27', lastNumber: 1 },
      });

      await prisma.invoice.create({
        data: {
          invoiceNumber: 'LH/2026-27/0001',
          orderId: order.id,
          companyName: 'Legalhigh Corporate Law LLP',
          companyGstin: '27AABCL1234F1Z5',
          companyStateCode: '27',
          companyAddress: '14th Floor, Nariman Bhavan, Nariman Point, Mumbai - 400021',
          customerName: client1.fullName,
          customerCompany: client1.companyName,
          customerAddress: '402, Sapphire Chambers, BKC, Mumbai',
          customerState: 'Maharashtra',
          customerStateCode: '27',
          customerPinCode: '400051',
          customerGstin: client1.gstin,
          isInterState: false,
          taxableTotal: '12000.00',
          cgstTotal: '1080.00',
          sgstTotal: '1080.00',
          igstTotal: '0.00',
          gstTotal: '2160.00',
          grandTotal: '14160.00',
          paymentStatus: PaymentStatus.PAID,
          items: {
            create: [
              {
                serviceName: svc.name,
                sacCode: svc.sacCode,
                description: svc.description,
                quantity: 1,
                unitPrice: '12000.00',
                gstRate: '18.00',
                taxableAmt: '12000.00',
                cgstAmt: '1080.00',
                sgstAmt: '1080.00',
                igstAmt: '0.00',
                totalAmt: '14160.00',
              },
            ],
          },
        },
      });
    }
  }

  console.log('Seed completed successfully.');
  console.log('Admin:', admin.email, '| Client 1:', client1.email, '| Client 2:', client2.email);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
