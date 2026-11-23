const jwt = require('jsonwebtoken');

const token = jwt.sign(
  {
    userId: 'cmt835t30000487i4qp8wsslq',
    tenantId: null,
    email: 'david@diariodeobra.com',
    name: 'David Silva (Dono)',
    role: 'SUPER_ADMIN',
    tokenVersion: 1,
  },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

async function testProd() {
  const cookie = 'obrasync_session=' + token;

  const resTenants = await fetch('https://obrasync-delta.vercel.app/api/admin/tenants', {
    headers: { Cookie: cookie }
  });
  console.log('STATUS /api/admin/tenants:', resTenants.status);
  const textTenants = await resTenants.text();
  console.log('TEXT /api/admin/tenants:', textTenants);

  const resMetrics = await fetch('https://obrasync-delta.vercel.app/api/admin/metrics', {
    headers: { Cookie: cookie }
  });
  console.log('STATUS /api/admin/metrics:', resMetrics.status);
  const textMetrics = await resMetrics.text();
  console.log('TEXT /api/admin/metrics:', textMetrics);
}

testProd().catch(console.error);
