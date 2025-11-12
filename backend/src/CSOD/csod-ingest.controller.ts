import { Controller, Get, Query } from '@nestjs/common';
import { CsodIngestService } from './csod-ingest.service';

@Controller('csod')
export class CsodIngestController {
  constructor(private readonly svc: CsodIngestService) {}

  /**
   * Mesmos @Query do endpoint de XML.
   * Ex.: GET /csod/ingest/recruiting/jobrequisitiondetails?...params
   * Retorna JSON: { total, created, updated }
   */
  @Get('ingest/recruiting/jobrequisitiondetails')
  async ingest(@Query() query: Record<string, any>) {
    return this.svc.ingestJobRequisitionDetails(query);
  }
}
