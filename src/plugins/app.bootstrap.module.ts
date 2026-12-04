import { Module } from '@nestjs/common';
import { AppBootstrapService } from '@basiqa/plugins/AppBootstrapService';

@Module({
  providers: [AppBootstrapService],
  exports: [AppBootstrapService],
})
export class AppBootstrapModule {}
