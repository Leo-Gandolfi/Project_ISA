import { Controller, Get, Post, Query, Logger } from '@nestjs/common';
import { VacancyService } from './vacancy.service';

@Controller('api/vacancy')
export class VacancyController {
  private readonly logger = new Logger(VacancyController.name);

  constructor(private readonly service: VacancyService) {}

  // GET /api/vacancy/fetch
  @Get('fetch')
  fetch(
    @Query('statuses') statuses?: string,
    @Query('fromDate') fromDate?: string,
    @Query('pagesize') pagesize?: string,
  ) {
    this.logger.log(`GET /api/vacancy/fetch -> statuses=${statuses} fromDate=${fromDate} pagesize=${pagesize}`);
    return this.service.fetchFromCsod({
      statuses,
      fromDate,
      pagesize: pagesize ? Number(pagesize) : undefined,
    });
  }

  // POST /api/vacancy/sync (salva no MySQL)
  @Post('sync')
  async sync(
    @Query('statuses') statuses?: string,
    @Query('fromDate') fromDate?: string,
    @Query('pagesize') pagesize?: string,
  ) {
    this.logger.log(`POST /api/vacancy/sync -> statuses=${statuses} fromDate=${fromDate} pagesize=${pagesize}`);
    const res = await this.service.syncToDb({
      statuses,
      fromDate,
      pagesize: pagesize ? Number(pagesize) : undefined,
    });
    this.logger.log(`POST /api/vacancy/sync OK -> upserts=${res.upserts}`);
    return res;
  }

  // GET /api/vacancy (lista do banco)
  @Get()
  list(@Query('skip') skip = '0', @Query('take') take = '20') {
    this.logger.log(`GET /api/vacancy -> skip=${skip} take=${take}`);
    return this.service.listFromDb(Number(skip), Number(take));
  }
}
