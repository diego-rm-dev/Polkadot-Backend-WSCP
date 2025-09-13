import { Module } from '@nestjs/common';
import { PolkadotService } from './polkadot.service';
import { PolkadotController } from './polkadot.controller';
import { PolkadotConfig } from '../config/polkadot.config';

@Module({
  providers: [PolkadotService, PolkadotConfig],
  controllers: [PolkadotController],
  exports: [PolkadotService],
})
export class PolkadotModule {}
