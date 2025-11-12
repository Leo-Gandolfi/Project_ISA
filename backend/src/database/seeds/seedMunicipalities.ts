import { readFileSync } from 'fs';
import { PrismaClient } from 'generated/prisma';
import { join } from 'path';

type UFJson = {
    id: number;
    sigla: string;
    nome: string;
    regiao: { id: number; sigla: string; nome: string };
};

type MunicipalityRow = {
    id: number;
    nome: string;
    UF: UFJson;
};

export async function seedMunicipalities() {
    const prisma = new PrismaClient();
    try {
        const jsonPath = join(process.cwd(), 'src', 'database', 'jsons', 'municipios.json');
        const raw = readFileSync(jsonPath, 'utf8');
        const rows: MunicipalityRow[] = JSON.parse(raw);

        const data = rows.map((m) => ({
            id: Number(m.id),
            name: String((m.nome ?? '')).trim(),
            state_id: Number(m.UF?.id),
        }));

        for (const m of data) {
            if (!m.id || !m.name || !m.state_id) {
                throw new Error(`Município inválido: ${JSON.stringify(m)}`);
            }
        }

        const CHUNK = 500;
        for (let i = 0; i < data.length; i += CHUNK) {
            const slice = data.slice(i, i + CHUNK);
            await prisma.$transaction(
                slice.map((m) =>
                    prisma.municipality.upsert({
                        where: { id: m.id },
                        update: { name: m.name, state_id: m.state_id },
                        create: m,
                    })
                )
            );
            if ((i / CHUNK) % 5 === 0) {
                console.log(`... municípios processados: ${Math.min(i + CHUNK, data.length)} / ${data.length}`);
            }
        }

        const count = await prisma.municipality.count();
        console.log(`✅ Seed de municípios concluído. Total na base: ${count}`);
    } finally {
        await prisma.$disconnect();
    }
}
