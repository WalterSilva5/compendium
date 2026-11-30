import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { HealthModule } from './modules/health/health.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { BackupModule } from './modules/backup/backup.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { AiProviderModule } from './modules/ai-provider/ai-provider.module';
import { ObsidianModule } from './modules/obsidian/obsidian.module';
import { TutorModule } from './modules/tutor/tutor.module';

/**
 * Módulos do produto educacional: acervo, notas, tutor, Obsidian e backup.
 * Nenhum módulo de investimento é carregado neste processo.
 *
 * Reproduz a infra global do AppModule: env via ConfigModule, cron do
 * agendador (o BackupScheduler registra o `@Cron` horário do backup,
 * que se auto-respeita ENABLE_CRON/backup.enabled), rate limit global
 * via ThrottlerGuard e Prisma/Common como módulos globais.
 *
 * Sem AuthModule: o produto roda em modo local (AUTH_ENABLED=false,
 * padrão), o JwtAuthGuard libera a requisição antes de acionar o passport
 * e o TenantGuard/LocalModeService garantem o usuário/tenant `local`.
 * O backend completo (`dist/main`) é legado e mantém o AuthModule.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    CommonModule,
    HealthModule,
    CatalogModule,
    BackupModule,
    DocumentsModule,
    AiProviderModule,
    ObsidianModule,
    TutorModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppLiteModule {}
