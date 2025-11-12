import { seedMunicipalities } from "./seeds/seedMunicipalities";
import { seedRegions } from "./seeds/seedRegions";
import { seedStates } from "./seeds/seedStates";

async function main() {
    try {
        await seedRegions();
        await seedStates();
        await seedMunicipalities();
    }
    catch (error) {
        console.error('❌ Seed falhou:', error);
        process.exit(1);
    }
}

main();