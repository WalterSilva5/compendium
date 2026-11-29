import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { PortfoliosModule } from '../portfolios/portfolios.module';
import { OpportunitiesModule } from '../opportunities/opportunities.module';
import { FinanceModule } from '../finance/finance.module';
import { DocumentsModule } from '../documents/documents.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { DailyService } from './daily.service';
import { DailyController } from './daily.controller';

@Module({
  imports: [
    MarketModule,
    PortfoliosModule,
    OpportunitiesModule,
    FinanceModule,
    DocumentsModule,
    NotificationsModule,
  ],
  providers: [DailyService],
  controllers: [DailyController],
  exports: [DailyService],
})
export class DailyModule {}
