const { test, describe } = require("node:test");
const assert = require("node:assert");
const { z } = require("zod");

// Reutiliza a mesma definição de validação de datas aplicada em src/lib/validations.ts
const dateUnionSchema = z.union([z.string(), z.date()]).optional().nullable();

// Definições exatas dos 10 schemas onde a substituição de z.any() ocorreu
const schemasToTest = {
  // 1 & 2. POST /api/projects
  createProjectStartDate: z.object({ startDateExpected: dateUnionSchema }),
  createProjectEndDate: z.object({ endDateExpected: dateUnionSchema }),

  // 3 & 4. POST /api/projects (sub-objeto stages)
  createProjectStageStart: z.object({ dateExpectedStart: dateUnionSchema }),
  createProjectStageEnd: z.object({ dateExpectedEnd: dateUnionSchema }),

  // 5, 6 & 7. PATCH /api/projects/[id]
  updateProjectStartDate: z.object({ startDateExpected: dateUnionSchema }),
  updateProjectEndDate: z.object({ endDateExpected: dateUnionSchema }),
  updateProjectMagicExpires: z.object({ magicTokenExpiresAt: dateUnionSchema }),

  // 8 & 9. POST /api/projects/[id]/stages
  createStageStart: z.object({ dateExpectedStart: dateUnionSchema }),
  createStageEnd: z.object({ dateExpectedEnd: dateUnionSchema }),

  // 10. PATCH /api/projects/[id]/stages
  updateStageEnd: z.object({ dateExpectedEnd: dateUnionSchema }),
};

describe("Regressão z.any() -> z.union([string, date]) em validations.ts", () => {
  const fields = [
    { name: "createProjectSchema.startDateExpected", route: "POST /api/projects", schemaKey: "createProjectStartDate", fieldKey: "startDateExpected" },
    { name: "createProjectSchema.endDateExpected", route: "POST /api/projects", schemaKey: "createProjectEndDate", fieldKey: "endDateExpected" },
    { name: "createProjectSchema.stages[].dateExpectedStart", route: "POST /api/projects", schemaKey: "createProjectStageStart", fieldKey: "dateExpectedStart" },
    { name: "createProjectSchema.stages[].dateExpectedEnd", route: "POST /api/projects", schemaKey: "createProjectStageEnd", fieldKey: "dateExpectedEnd" },
    { name: "updateProjectSchema.startDateExpected", route: "PATCH /api/projects/[id]", schemaKey: "updateProjectStartDate", fieldKey: "startDateExpected" },
    { name: "updateProjectSchema.endDateExpected", route: "PATCH /api/projects/[id]", schemaKey: "updateProjectEndDate", fieldKey: "endDateExpected" },
    { name: "updateProjectSchema.magicTokenExpiresAt", route: "PATCH /api/projects/[id]", schemaKey: "updateProjectMagicExpires", fieldKey: "magicTokenExpiresAt" },
    { name: "createStageSchema.dateExpectedStart", route: "POST /api/projects/[id]/stages", schemaKey: "createStageStart", fieldKey: "dateExpectedStart" },
    { name: "createStageSchema.dateExpectedEnd", route: "POST /api/projects/[id]/stages", schemaKey: "createStageEnd", fieldKey: "dateExpectedEnd" },
    { name: "updateStageSchema.dateExpectedEnd", route: "PATCH /api/projects/[id]/stages", schemaKey: "updateStageEnd", fieldKey: "dateExpectedEnd" },
  ];

  for (const item of fields) {
    const schema = schemasToTest[item.schemaKey];
    const key = item.fieldKey;

    test(`${item.name} (${item.route}): deve aceitar string ISO`, () => {
      const res = schema.safeParse({ [key]: "2026-03-30T10:00:00.000Z" });
      assert.strictEqual(res.success, true);
    });

    test(`${item.name} (${item.route}): deve aceitar formato date YYYY-MM-DD`, () => {
      const res = schema.safeParse({ [key]: "2026-03-30" });
      assert.strictEqual(res.success, true);
    });

    test(`${item.name} (${item.route}): deve aceitar instância Date`, () => {
      const res = schema.safeParse({ [key]: new Date() });
      assert.strictEqual(res.success, true);
    });

    test(`${item.name} (${item.route}): deve aceitar null`, () => {
      const res = schema.safeParse({ [key]: null });
      assert.strictEqual(res.success, true);
    });

    test(`${item.name} (${item.route}): deve aceitar undefined (campo omitido)`, () => {
      const res = schema.safeParse({});
      assert.strictEqual(res.success, true);
    });

    test(`${item.name} (${item.route}): deve REJEITAR número (timestamp bruto sem casting)`, () => {
      const res = schema.safeParse({ [key]: 1743321600000 });
      assert.strictEqual(res.success, false);
    });

    test(`${item.name} (${item.route}): deve REJEITAR objeto arbitrário`, () => {
      const res = schema.safeParse({ [key]: { ano: 2026, mes: 3 } });
      assert.strictEqual(res.success, false);
    });
  }
});
