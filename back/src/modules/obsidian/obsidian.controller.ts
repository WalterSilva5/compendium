import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { UpdateObsidianDto } from './dto/update-obsidian.dto';
import { ObsidianService } from './obsidian.service';

@ApiTags('obsidian')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('obsidian')
export class ObsidianController {
  constructor(private readonly obsidian: ObsidianService) {}

  @Get('settings')
  settings(@TenantId() tenantId: string) {
    return this.obsidian.status(tenantId);
  }

  @Put('settings')
  update(@TenantId() tenantId: string, @Body() dto: UpdateObsidianDto) {
    return this.obsidian.updateSettings(tenantId, dto);
  }

  @Get('status')
  status(@TenantId() tenantId: string) {
    return this.obsidian.status(tenantId);
  }

  @Post('sync')
  sync(@TenantId() tenantId: string) {
    return this.obsidian.sync(tenantId);
  }
}
