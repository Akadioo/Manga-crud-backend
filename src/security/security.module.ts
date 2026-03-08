import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppTokenGuard } from './app-token.guard';

@Module({
  imports: [ConfigModule],
  providers: [AppTokenGuard],
  exports: [AppTokenGuard],
})
export class SecurityModule {}
