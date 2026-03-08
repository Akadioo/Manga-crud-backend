import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { customLogger } from './logger/logger';
import { ApiModule } from './api/api.module';
import configurations from './config/configurations';
import { SecurityModule } from './security/security.module';
import { HealthModule } from './health/health.module';
import { ResendModule } from './mail/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configurations],
      isGlobal: true,
      envFilePath: ['.env'],
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get('database');

        return {
          type: 'postgres',
          host: dbConfig.host,
          port: dbConfig.port,
          username: dbConfig.username,
          password: dbConfig.password,
          database: dbConfig.database,
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: false,
          ssl: {
            rejectUnauthorized: false,
          },
        };
      },
      inject: [ConfigService],
    }),

    ApiModule,
    SecurityModule,
    HealthModule,
    ResendModule,

    LoggerModule.forRoot({
      pinoHttp: customLogger,
    }),
  ],
})
export class AppModule {}
