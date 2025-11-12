import { readFileSync } from 'fs';
import { PrismaClient } from 'generated/prisma';
import { join } from 'path';

type StateRow = {
  id: number | string;
  sigla: string;
  nome: string;
  regiao: { id: number };
};

export async function seedStates() {
  const prisma = new PrismaClient();

  try {
    const jsonPath = join(process.cwd(), 'src', 'database', 'jsons', 'estados.json');
    const raw = readFileSync(jsonPath, 'utf8');
    const rows: StateRow[] = JSON.parse(raw);

    const data = rows.map(s => ({
      id: Number(s.id),
      acronym: (s.sigla ?? '').trim(),
      name: (s.nome ?? '').trim(),
      region_id: Number(s.regiao.id),
    }));

    for (const s of data) {
      if (!s.id || !s.acronym || !s.name || !s.region_id) {
        throw new Error(`Estado inválido: ${JSON.stringify(s)}`);
      }
    }

    for (const s of data) {
      await prisma.state.upsert({
        where: { id: s.id },
        update: { acronym: s.acronym, name: s.name, region_id: s.region_id },
        create: s,
      });
    }

    const count = await prisma.state.count();
    console.log(`✅ Seed de estados concluído. Total na base: ${count}`);
  } finally {
    await prisma.$disconnect();
  }
}