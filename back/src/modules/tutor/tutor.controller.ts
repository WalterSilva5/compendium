import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TutorChatDto } from './dto/tutor-chat.dto';
import { TutorDiagramDto } from './dto/tutor-diagram.dto';
import { TutorService } from './tutor.service';

@ApiTags('tutor')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('tutor')
export class TutorController {
  constructor(private readonly tutor: TutorService) {}

  @Post('chat')
  chat(@TenantId() tenantId: string, @Body() dto: TutorChatDto) {
    return this.tutor.chat(tenantId, dto);
  }

  @Post('diagram')
  diagram(@TenantId() tenantId: string, @Body() dto: TutorDiagramDto) {
    return this.tutor.diagram(tenantId, dto);
  }
}
