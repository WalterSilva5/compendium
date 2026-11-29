import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BackupGuard } from './backup.guard';
import { BackupService } from './backup.service';
import { UpdateBackupSettingsDto } from './dto/update-backup-settings.dto';

@ApiTags('backup')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, BackupGuard)
@Controller('backup')
export class BackupController {
  constructor(private readonly backup: BackupService) {}

  @Get('settings')
  settings() {
    return this.backup.status();
  }

  @Put('settings')
  update(@Body() dto: UpdateBackupSettingsDto) {
    return this.backup.updateSettings(dto);
  }

  @Post('run')
  run() {
    return this.backup.runBackup('manual');
  }

  @Get('files')
  files() {
    return this.backup.listFiles();
  }
}
