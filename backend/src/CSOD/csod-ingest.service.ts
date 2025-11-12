import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CsodClientService } from './csod.client.service';
import { XMLParser } from 'fast-xml-parser';

@Injectable()
export class CsodIngestService {
  private readonly logger = new Logger(CsodIngestService.name);

  constructor(
    private readonly csodClient: CsodClientService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Recebe os mesmos @Query do endpoint de XML,
   * chama o client, parseia, mapeia e upserta no banco.
   */
  async ingestJobRequisitionDetails(query: Record<string, any>) {
    const xml = await this.csodClient.getJobRequisitionDetails(query);

    // 1) Parse XML (removendo prefixos de namespace, p/ facilitar)
    const parser = new XMLParser({
      ignoreAttributes: false,
      removeNSPrefix: true,
      trimValues: true,
    });
    const parsed = parser.parse(xml);

    // 2) Navega até a raiz de dados (cornerstoneApi -> data -> JobRequisition)
    const data = parsed?.cornerstoneApi?.data;
    if (!data) {
      this.logger.warn('XML sem nó "cornerstoneApi.data"');
      return { total: 0, created: 0, updated: 0 };
    }

    let requisitions = data?.JobRequisition ?? [];
    if (!Array.isArray(requisitions)) requisitions = [requisitions];

    // 3) Mapeamento para shape do Prisma.Job
    const jobs = requisitions.map((r) => this.mapJobFromXml(r));

    // 4) Upsert idempotente por external_ref
    let created = 0;
    let updated = 0;

    await this.prisma.$transaction(async (tx) => {
      for (const job of jobs) {
        // external_ref é obrigatório para idempotência
        if (!job.external_ref) {
          this.logger.warn(`Pulando registro sem external_ref: ${JSON.stringify(job)}`);
          continue;
        }

        const exists = await tx.job.findUnique({
          where: { external_ref: job.external_ref },
          select: { id: true },
        });

        await tx.job.upsert({
          where: { external_ref: job.external_ref },
          create: job as any, // TS: enums podem variar conforme seu schema
          update: {
            // Atualiza os campos que fazem sentido na sua operação
            title: job.title,
            position: job.position,
            division: job.division,
            address: job.address,
            employment_type: job.employment_type,
            minimum_qualification: job.minimum_qualification,
            job_responsibilities: job.job_responsibilities,
            hiring_manager: job.hiring_manager,
            create_date_local: job.create_date_local,
            open_date_local: job.open_date_local,
            target_hire_date: job.target_hire_date,
            area: job.area,
            locality: job.locality,
            responsibilities: job.responsibilities,
            status: job.status as any,     // ver observação sobre enums abaixo
            visibility: job.visibility as any,
            contract_type: job.contract_type as any,
            raw_data: job.raw_data,
          },
        });

        if (exists) updated++; else created++;
      }
    });

    return { total: jobs.length, created, updated };
  }

  /**
   * Converte um nó JobRequisition do XML em um objeto compatível com Prisma.Job.
   * OBS: status/visibility/contract_type estão com "defaults" seguros para teste manual;
   * ajuste o mapping conforme seus enums.
   */
  private mapJobFromXml(r: any) {
    // Helpers de datas dd/MM/yyyy
    const parsePtDate = (s?: string) => {
      if (!s) return null;
      // esperado "dd/MM/yyyy"
      const [dd, mm, yyyy] = s.split('/');
      if (!dd || !mm || !yyyy) return null;
      return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    };

    // Responsabilidades (lista → string)
    const respList = r?.JobResponsibilities?.JobResponsibility ?? [];
    const arr = Array.isArray(respList) ? respList : [respList];
    const responsibilities = arr
      .map((x) => x?.Responsibility)
      .filter(Boolean)
      .join('\n');

    // Address plano (fallback se quiser algo mais granular)
    const address =
      r?.Address ||
      [
        r?.AddressDetails?.Line1,
        r?.AddressDetails?.Line2,
        r?.AddressDetails?.City,
        r?.AddressDetails?.State,
        r?.AddressDetails?.Country,
      ]
        .filter(Boolean)
        .join(', ') ||
      null;

    // Localidade para compat (use City como “locality” por padrão)
    const locality = r?.AddressDetails?.City || r?.Location || null;

    // Hiring manager JSON
    const hiringManager = r?.HiringManager
      ? {
          Id: r.HiringManager.Id ?? null,
          Name: r.HiringManager.Name ?? null,
          Ref: r.HiringManager.Ref ?? null,
        }
      : null;

    // Defaults para o piloto manual (ajuste depois aos seus enums reais)
    const DEFAULT_STATUS = 'OPEN';      // <— mapeie "Aberta"/"Open" para o enum real
    const DEFAULT_VISIBILITY = 'PUBLIC'; // <— ajuste ao seu enum Visibility
    const DEFAULT_CONTRACT = null;       // <— ou derive de EmploymentStatus se já tiver um enum pronto

    return {
      external_ref: r?.Id?.toString() ?? null,      // UNIQUE
      title: r?.Title ?? r?.DefaultName ?? 'Sem título',
      position: r?.Position ?? null,
      division: r?.Division ?? null,
      address,
      employment_type: r?.EmploymentType ?? null,
      minimum_qualification: r?.MinimumQualification ?? null,
      job_responsibilities: responsibilities || null,
      hiring_manager: hiringManager,
      create_date_local: parsePtDate(r?.CreateDateLocal),
      open_date_local: parsePtDate(r?.OpenDateLocal),
      target_hire_date: parsePtDate(r?.TargetHireDate),

      // Compat com seu sistema atual
      area: r?.Division ?? null,
      locality,
      responsibilities: responsibilities || null,

      // Requeridos no schema
      status: DEFAULT_STATUS as any,
      visibility: DEFAULT_VISIBILITY as any,
      contract_type: DEFAULT_CONTRACT as any,

      // Guarde o bruto para auditoria / diffs
      raw_data: r ?? null,
    };
  }
}
