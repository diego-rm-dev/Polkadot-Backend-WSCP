import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { PolkadotModule } from './polkadot/polkadot.module';
import { AccountsModule } from './accounts/accounts.module';
import { TransactionsModule } from './transactions/transactions.module';
import { BlocksModule } from './blocks/blocks.module';
import { StakingModule } from './staking/staking.module';
import { CommonModule } from './common/common.module';
import { DatabaseConfig } from './config/database.config';
import { PolkadotConfig } from './config/polkadot.config';

@Module({
  imports: [
    // Configuración global
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Configuración de base de datos (deshabilitado temporalmente)
    // TypeOrmModule.forRootAsync({
    //   useClass: DatabaseConfig,
    // }),

    // Configuración de rate limiting
    ThrottlerModule.forRoot({
      ttl: 60000, // 1 minuto
      limit: 100, // 100 requests por minuto
    }),

    // Módulos de la aplicación
    CommonModule,
    AuthModule,
    PolkadotModule,
    AccountsModule,
    TransactionsModule,
    BlocksModule,
    StakingModule,
  ],
})
export class AppModule {}
