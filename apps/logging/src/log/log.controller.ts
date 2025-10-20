import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { LogService } from './log.service';
import { EventPattern } from '@nestjs/microservices';

@Controller('logs')
export class LogController {
  constructor(private readonly logService: LogService) {}

  // HTTP endpoint for testing
  @Post()
  async createLog(@Body() log: any) {
    return this.logService.createLog(log);
  }

  // HTTP endpoint to search logs
  @Get()
  async searchLogs(@Query('q') query: string) {
    return this.logService.searchLogs(query);
  }

  // Microservice endpoint (for other services)
  @EventPattern('create_log')
  async handleCreateLog(log: any) {
    await this.logService.createLog(log);
  }
}
