import { Module } from '@nestjs/common';
import { AiProviderModule } from '../ai-provider/ai-provider.module';
import { CatalogModule } from '../catalog/catalog.module';
import { TutorController } from './tutor.controller';
import { TutorService } from './tutor.service';

@Module({
  imports: [AiProviderModule, CatalogModule],
  controllers: [TutorController],
  providers: [TutorService],
})
export class TutorModule {}
