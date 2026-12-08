import request from 'supertest';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import app from '../src/app';
import { prisma } from '../src/config/prisma';

let adminToken = '';
let clientToken = '';
let serviceId = 0;
let cartItemId = 0;
let orderId = 0;
let invoiceId = 0;
let refundId = 0;

beforeAll(async () => {
  await prisma.$connect();

  // Ensure clean test admin
  const adminEmail = 'testadmin@legalhigh.com';
  const passwordHash = await bcrypt.hash('TestAdmin@123', 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      fullName: 'Test Admin',
      email: adminEmail,
      phone: '+91-9000000001',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: adminEmail, password: 'TestAdmin@123' });
  adminToken = adminLogin.body.data.token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Legalhigh API Integration Tests', () => {
  const uniqueEmail = `testclient_${Date.now()}@example.com`;

  test('1. Client registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Test Client',
      email: uniqueEmail,
      phone: '+91-9876543210',
      companyName: 'Test Corp',
      password: 'Password@123',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  test('2. Login with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: 'Password@123' });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    clientToken = res.body.data.token;
  });

  test('3. Login with incorrect credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: 'WrongPassword' });
    expect(res.status).toBe(401);
  });

  test('4. Unauthorized API access is rejected', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });

  test('5. Admin role authorization blocks client', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(res.status).toBe(403);
  });

  test('6. Admin service creation', async () => {
    const res = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: `Test Legal Advisory ${Date.now()}`,
        category: 'Corporate',
        description: 'Automated test legal advisory service for integration testing.',
        price: 10000,
        gstRate: 18,
      });
    expect(res.status).toBe(201);
    serviceId = res.body.data.id;
  });

  test('7. Add service to cart & 8. Update cart quantity & 9. Cart total calculation', async () => {
    const addRes = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ serviceId, quantity: 1 });
    expect(addRes.status).toBe(201);
    cartItemId = addRes.body.data.items[0].id;

    const updRes = await request(app)
      .put(`/api/cart/items/${cartItemId}`)
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ quantity: 2 });
    expect(updRes.status).toBe(200);
    expect(updRes.body.data.subtotal).toBe('20000.00');
    expect(updRes.body.data.gstTotal).toBe('3600.00');
    expect(updRes.body.data.grandTotal).toBe('23600.00');
  });

  test('10. Order creation, unique invoice numbering & invoice generation', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        billingName: 'Test Client',
        billingEmail: uniqueEmail,
        billingPhone: '+91-9876543210',
        billingAddress: '101 Test Street',
        billingCity: 'Mumbai',
        billingState: 'Maharashtra',
        billingStateCode: '27',
        billingPinCode: '400001',
      });
    expect(res.status).toBe(201);
    orderId = res.body.data.order.id;
    invoiceId = res.body.data.invoice.id;
    expect(res.body.data.invoice.invoiceNumber).toMatch(/^LH\/\d{4}-\d{2}\/\d{4}$/);
  });

  test('11. Invalid order status transition is prevented', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PENDING' });
    expect(res.status).toBe(400);
  });

  test('12. Invoice PDF endpoint returns PDF', async () => {
    const res = await request(app)
      .get(`/api/invoices/${invoiceId}/pdf`)
      .set('Authorization', `Bearer ${clientToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
  });

  test('13. Refund amount validation & 14. Partial refund & 15. Duplicate refund prevention', async () => {
    // Exceeds grandTotal
    const badRes = await request(app)
      .post('/api/refunds')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        orderId,
        requestedAmount: 999999,
        reason: 'Testing excessive refund amount validation.',
      });
    expect(badRes.status).toBe(400);

    // Valid partial refund
    const okRes = await request(app)
      .post('/api/refunds')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        orderId,
        requestedAmount: 5000,
        reason: 'Partial scope reduction requested by client.',
      });
    expect(okRes.status).toBe(201);
    refundId = okRes.body.data.id;

    // Duplicate pending refund
    const dupRes = await request(app)
      .post('/api/refunds')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        orderId,
        requestedAmount: 1000,
        reason: 'Duplicate refund attempt while one is pending.',
      });
    expect(dupRes.status).toBe(409);

    // Admin approves partial refund
    const procRes = await request(app)
      .patch(`/api/refunds/${refundId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'APPROVE', approvedAmount: 5000 });
    expect(procRes.status).toBe(200);
    expect(procRes.body.data.status).toBe('PROCESSED');
  });
});
