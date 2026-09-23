import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Métricas Customizadas
const errorRate = new Rate('error_rate');
const rateLimitHits = new Counter('rate_limit_429_hits');
const portalDuration = new Trend('portal_response_time');

export const options = {
  stages: [
    { duration: '20s', target: 50 },
    { duration: '30s', target: 200 },
    { duration: '30s', target: 500 },
    { duration: '30s', target: 1000 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000'],
    'error_rate': ['rate<0.05'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'https://obrasync-bf1t.onrender.com';
const MAGIC_TOKEN = __ENV.MAGIC_TOKEN || 'coloque-o-token-aqui';

export default function () {
  // Liveness probe
  group('01. Health Check', function () {
    const res = http.get(`${BASE_URL}/api/health`);
    check(res, {
      'health status 200': (r) => r.status === 200,
    });
  });

  // Portal do Cliente
  if (MAGIC_TOKEN && MAGIC_TOKEN !== 'coloque-o-token-aqui') {
    group('02. Portal do Cliente', function () {
      const start = Date.now();
      const res = http.get(`${BASE_URL}/api/client/portal/${MAGIC_TOKEN}?page=1&limit=6`);
      portalDuration.add(Date.now() - start);

      const isOk = check(res, {
        'portal status 200 or 404': (r) => [200, 404, 429].includes(r.status),
      });

      if (!isOk && res.status >= 500) {
        errorRate.add(1);
      } else {
        errorRate.add(0);
      }
    });
  }

  sleep(0.3);
}
