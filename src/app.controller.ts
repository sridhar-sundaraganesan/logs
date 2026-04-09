import { Controller, Get, UseInterceptors } from '@nestjs/common';

import { AppService } from './app.service';
import { LoggingInterceptor } from './logging.interceptor';

@UseInterceptors(LoggingInterceptor)
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('test')
  getTest() {
    return { message: 'Testing correlation ID logging' };
  }
}
