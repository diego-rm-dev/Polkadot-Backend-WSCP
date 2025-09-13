import { Module, Global } from '@nestjs/common';
import { ErrorHandlerService } from './services/error-handler.service';
import { HealthController } from './controllers/health.controller';

@Global()
@Module({
  controllers: [HealthController],
  providers: [ErrorHandlerService],
  exports: [ErrorHandlerService],
})
export class CommonModule {}
