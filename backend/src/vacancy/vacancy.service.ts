import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import { PrismaService } from '../database/prisma.service';

type FetchParams = { statuses?: string; fromDate?: string; pagesize?: number };

function parseDateMaybe(s?: string | null): Date | null {
  if (!s) return null;
  // tenta ISO direto
  const iso = new Date(s);
  if (!isNaN(iso.getTime())) return iso;
  // tenta formato dd/mm/yyyy
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (m) {
    const [, dd, mm, yyyy] = m;
    const d = new Date(+yyyy, +mm - 1, +dd);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

@Injectable()
export class VacancyService {
  private readonly logger = new Logger(VacancyService.name);

  constructor(private prisma: PrismaService) {}

  /** Monta a URL para buscar as vagas no CSOD (mock local) */
  private buildUrl({ statuses = 'open', fromDate, pagesize = 20 }: FetchParams) {
    const base = 'http://localhost:3000/csod/recruiting/jobrequisitiondetails';
    const p = new URLSearchParams();
    p.set('statuses', statuses);
    if (fromDate) p.set('fromDate', fromDate);
    if (pagesize) p.set('pagesize', String(pagesize));
    return `${base}?${p.toString()}`;
  }

  async fetchFromCsod(params: FetchParams) {
    const url = this.buildUrl(params);
    this.logger.log(`Buscando vagas de: ${url}`);

    const { data } = await axios.get<string>(url, { responseType: 'text' });
    const xml = await parseStringPromise(data, { explicitArray: false });
    const node = xml?.cornerstoneApi?.data?.['a:JobRequisition'];
    const items = Array.isArray(node) ? node : node ? [node] : [];

    const mapped = items.map((a: any) => ({
      id: a['a:Id'] ? String(a['a:Id']) : undefined,
      positionId: a['a:PositionId'],
      title: a['a:Title'],
      division: a['a:Division'],
      divisionId: a['a:DivisionId'],
      employmentStatus: a['a:EmploymentStatus'],
      employmentType: a['a:EmploymentType'],
      address: a['a:Address'],
      currency: a['a:Currency'],
      openDateLocal: a['a:OpenDateLocal'],
      createDateLocal: a['a:CreateDateLocal'],
      lastModificationDate: a['a:LastModificationDate'],
      status: a['a:Status'],
      applicantCount: a['a:ApplicantCount'] ? Number(a['a:ApplicantCount']) : null,
      location: a['a:Location'],
      position: a['a:Position'],
      ref: a['a:Ref'],
      openings: a['a:Openings'] ? Number(a['a:Openings']) : null,
      priorityName: a['a:PriorityName'],
    }));

    this.logger.log(`Recebidas ${mapped.length} vaga(s) da API CSOD.`);
    return mapped;
  }

  async syncToDb(params: FetchParams) {
    const items = await this.fetchFromCsod(params);
    let upserts = 0;
    this.logger.log(`chegou aqui -----> ${items}.`);
    for (const it of items) {
      const externalRef = it.id ?? it.positionId ?? it.ref;
      if (!externalRef) continue; 

      const jobData = {
        external_ref: String(externalRef),
        title: it.title ?? null,
        position: it.position ?? null,
        division: it.division ?? null,
        address: it.address ?? null,
        employment_type: it.employmentType ?? null,

        minimum_qualification: null,
        job_responsibilities: null,
        hiring_manager: null as any,

        create_date_local: parseDateMaybe(it.createDateLocal ?? null),
        open_date_local: parseDateMaybe(it.openDateLocal ?? null),
        target_hire_date: null,

        area: it.division ?? null,
        locality: it.address ?? null,
        responsibilities: null,

        status: 'EM_ANDAMENTO' as const,
        visibility: 'PUBLICA' as const,
        contract_type: null,
        raw_data: it as any,
      };

      await this.prisma.job.upsert({
        where: { external_ref: jobData.external_ref },
        update: jobData,
        create: jobData,
      });

      upserts++;
    }

    this.logger.log(`✅ Sincronização concluída — ${upserts} vaga(s) salvas no banco.`);
    return { upserts, items };
  }

  /** Lista as vagas do banco */
  async listFromDb(skip = 0, take = 50) {
    this.logger.log(`chegou aqui listando tabela`);

    const [total, data] = await this.prisma.$transaction([
      this.prisma.job.count(),
      this.prisma.job.findMany({
        skip,
        take,
        orderBy: { updated_at: 'desc' },
      }),
    ]);
    this.logger.log(`Listando ${data.length}/${total} vagas do banco.`);
    return { total, data };
  }
}
