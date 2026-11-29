import { Module } from '@nestjs/common';
import { BackupController } from './backup.controller';
import { BackupGuard } from './backup.guard';
import { BackupScheduler } from './backup.scheduler';
import { BackupService } from './backup.service';

@Module({
  controllers: [BackupController],
  providers: [BackupService, BackupGuard, BackupScheduler],
  exports: [BackupService],
})
export class BackupModule {}
