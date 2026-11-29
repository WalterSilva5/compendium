import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { ContentLoader } from './content.loader';

@Module({
  controllers: [CatalogController],
  providers: [CatalogService, ContentLoader],
  exports: [CatalogService, ContentLoader],
})
export class CatalogModule {}
