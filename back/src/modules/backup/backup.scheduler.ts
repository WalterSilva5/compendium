import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { BackupService } from './backup.service';

/**
 * Agendador separado do serviço para o backup continuar testável sem carregar
 * as dependências de cron no Jest.
 */
@Injectable()
export class BackupScheduler {
  constructor(private readonly backup: BackupService) {}

  @Cron('0 * * * *')
  hourly(): Promise<void> {
    return this.backup.runIfDue();
  }
}
