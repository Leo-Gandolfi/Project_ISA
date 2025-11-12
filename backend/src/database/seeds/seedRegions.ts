import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from "generated/prisma";

type RegionRow = {
    id: number;
    sigla: string;
    nome: string;
};


export async function seedRegions() {
    const prisma = new PrismaClient();
    try {
        const jsonPath = join(process.cwd(), 'src', 'database', 'jsons', 'regioes.json');
        const raw = readFileSync(jsonPath, 'utf8');
        const rows: RegionRow[] = JSON.parse(raw);

        const data = rows.map(r => ({
            id: Number(r.id),
            acronym: (r.sigla ?? '').trim(),
            name: (r.nome ?? '').trim(),
        }));

        for (const r of data) {
            if (!r.id || !r.acronym || !r.name) {
                throw new Error(`Região inválida: ${JSON.stringify(r)}`);
            }
        }

        for (const r of data) {
            await prisma.region.upsert({
                where: { id: r.id },
                update: { acronym: r.acronym, name: r.name },
                create: r,
            });
        }

        const count = await prisma.region.count();
        console.log(`✅ Seed de regiões concluído. Total na base: ${count}`);
    } finally {
        await prisma.$disconnect();
    }
}