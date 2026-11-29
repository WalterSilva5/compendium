import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { DailyService } from './daily.service';

/** Rotina diária de dinheiro: panorama, oportunidades, riscos, caixa e plano do dia. */
@Controller('daily')
@UseGuards(JwtAuthGuard, TenantGuard)
export class DailyController {
  constructor(private readonly daily: DailyService) {}

  @Get()
  desk(@TenantId() tenantId: string, @Query('refresh') refresh?: string) {
    return this.daily.desk(tenantId, refresh === 'true' || refresh === '1');
  }

  @Post('refresh')
  refresh(@TenantId() tenantId: string) {
    return this.daily.desk(tenantId, true);
  }
}
