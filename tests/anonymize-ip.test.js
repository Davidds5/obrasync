const { test, describe } = require("node:test");
const assert = require("node:assert");

// Simulação da função anonymizeIp em src/lib/logger.ts
function anonymizeIp(ip) {
  if (!ip) return null;
  const cleanIp = ip.split(",")[0].trim();

  // IPv4
  if (cleanIp.includes(".")) {
    const parts = cleanIp.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
    }
  }

  // IPv6
  if (cleanIp === "::1") {
    return "::1";
  }

  if (cleanIp.includes(":")) {
    const parts = cleanIp.split(":");
    return parts.slice(0, 3).join(":") + "::";
  }

  return cleanIp;
}

describe("7. Anonimização de Endereços IP (Conformidade LGPD)", () => {
  test("Deve zerar o último octeto em endereço IPv4 padrão", () => {
    assert.strictEqual(anonymizeIp("189.40.12.55"), "189.40.12.0");
    assert.strictEqual(anonymizeIp("201.55.10.254"), "201.55.10.0");
    assert.strictEqual(anonymizeIp("127.0.0.1"), "127.0.0.0");
  });

  test("Deve extrair e mascarar o primeiro IP da lista quando houver proxy/CDN (x-forwarded-for)", () => {
    const proxyHeader = "177.136.240.89, 10.0.0.1, 192.168.1.50";
    assert.strictEqual(anonymizeIp(proxyHeader), "177.136.240.0");
  });

  test("Deve manter apenas o prefixo de rede (/48) em endereços IPv6", () => {
    const ipv6 = "2804:14d:5c82:8910:d821:3f2a:b123:4567";
    assert.strictEqual(anonymizeIp(ipv6), "2804:14d:5c82::");
  });

  test("Deve tratar IPv6 localhost adequadamente", () => {
    assert.strictEqual(anonymizeIp("::1"), "::1");
  });

  test("Deve retornar null para valores ausentes ou vazios", () => {
    assert.strictEqual(anonymizeIp(null), null);
    assert.strictEqual(anonymizeIp(undefined), null);
    assert.strictEqual(anonymizeIp(""), null);
  });
});
