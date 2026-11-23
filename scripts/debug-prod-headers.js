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

async function checkHeaders() {
  const cookie = 'obrasync_session=' + token;

  const res = await fetch('https://obrasync-delta.vercel.app/api/admin/tenants', {
    headers: { Cookie: cookie }
  });
  console.log('STATUS:', res.status, res.statusText);
  for (const [k, v] of res.headers.entries()) {
    console.log(`${k}: ${v}`);
  }
}

checkHeaders().catch(console.error);
