import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  @Get()
  list() {
    return [
      { channel: 'websocket', severity: 'info', title: 'AI signal generated', read: false },
      { channel: 'push', severity: 'warning', title: 'Volatility breaker armed', read: false }
    ];
  }
}
