import { Controller, Get } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller()
export class HealthController {
  constructor(private dataSource: DataSource) {}

  @Get(['health', 'ping'])
  async checkHealth() {
    try {
      await this.dataSource.query('SELECT 1');
      return { status: 'ok', service: 'crud', db: 'connected ✅' };
    } catch (err) {
      return {
        status: 'error',
        service: 'crud',
        db: 'disconnected ❌',
        error: err.message,
      };
    }
  }
}
