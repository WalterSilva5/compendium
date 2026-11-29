import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { CatalogService } from './catalog.service';
import { CreateGoalDto, UpdateGoalDto } from './dto/goal.dto';

@ApiTags('catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('home')
  home(@TenantId() tenantId: string) {
    return this.catalog.home(tenantId);
  }

  @Get('categories')
  categories(@TenantId() tenantId: string) {
    return this.catalog.categories(tenantId);
  }

  @Get('search')
  search(@TenantId() tenantId: string, @Query('q') q: string) {
    return this.catalog.search(tenantId, q || '');
  }

  @Get('tree')
  tree(@TenantId() tenantId: string) {
    return this.catalog.tree(tenantId);
  }

  @Get('courses/:category/:course')
  course(
    @TenantId() tenantId: string,
    @Param('category') category: string,
    @Param('course') course: string,
  ) {
    return this.catalog.course(tenantId, category, course);
  }

  @Get('lessons/:id')
  lesson(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.catalog.lesson(tenantId, id);
  }

  @Post('lessons/:id/complete')
  complete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.catalog.complete(tenantId, id);
  }

  @Post('lessons/:id/answer')
  answer(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { value?: string },
  ) {
    return this.catalog.answer(tenantId, id, String(body?.value || ''));
  }

  @Get('metrics')
  metrics(@TenantId() tenantId: string) {
    return this.catalog.metrics(tenantId);
  }

  @Get('goals')
  goals(@TenantId() tenantId: string) {
    return this.catalog.goals(tenantId);
  }

  @Post('goals')
  createGoal(@TenantId() tenantId: string, @Body() dto: CreateGoalDto) {
    return this.catalog.createGoal(tenantId, dto);
  }

  @Patch('goals/:id')
  updateGoal(@TenantId() tenantId: string, @Param('id') id: string, @Body() dto: UpdateGoalDto) {
    return this.catalog.updateGoal(tenantId, id, dto);
  }

  @Delete('goals/:id')
  deleteGoal(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.catalog.deleteGoal(tenantId, id);
  }
}
