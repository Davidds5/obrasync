const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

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
  if (cleanIp.includes(":")) {
    if (cleanIp.startsWith("::ffff:") || cleanIp.includes(".")) {
      const ipv4Part = cleanIp.split(":").pop();
      if (ipv4Part && ipv4Part.includes(".")) {
        const parts = ipv4Part.split(".");
        if (parts.length === 4) {
          return `::ffff:${parts[0]}.${parts[1]}.${parts[2]}.0`;
        }
      }
    }
    const parts = cleanIp.split(":");
    return parts.slice(0, 3).join(":") + "::";
  }

  return cleanIp;
}

async function main() {
  console.log("🔍 Buscando logs de acesso para anonimização retroativa...");
  const logs = await prisma.accessLog.findMany({
    where: {
      ip: { not: null },
    },
    select: {
      id: true,
      ip: true,
    },
  });

  console.log(`Encontrados ${logs.length} logs com IP.`);
  let updatedCount = 0;

  for (const log of logs) {
    if (!log.ip) continue;
    const masked = anonymizeIp(log.ip);
    if (masked && masked !== log.ip) {
      await prisma.accessLog.update({
        where: { id: log.id },
        data: { ip: masked },
      });
      updatedCount++;
    }
  }

  console.log(`✅ Concluído: ${updatedCount} logs de acesso anonimizados com sucesso.`);
}

main()
  .catch((err) => {
    console.error("❌ Erro ao anonimizar logs:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

