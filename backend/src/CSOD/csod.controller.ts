import { Controller, Get, Header, Query } from '@nestjs/common';
import { CsodClientService } from './csod.client.service';


@Controller('csod')
export class CsodController {
  constructor(private readonly csod: CsodClientService) {}

  
  @Get('recruiting/jobrequisitiondetails')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  async proxyJobRequisitionDetails(@Query() query: Record<string, any>) {
    return this.csod.getJobRequisitionDetails(query);
  }
}
