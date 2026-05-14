import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('trading')
@Controller('trading')
export class TradingController {
  @Get('strategies')
  strategies() {
    return [
      { id: 'dca-core', name: 'DCA Core', status: 'paper', risk: 'medium' },
      { id: 'grid-neon', name: 'Grid Neon', status: 'paused', risk: 'high' }
    ];
  }

  @Post('orders/simulate')
  simulate(@Body() body: Record<string, unknown>) {
    return { mode: 'paper', accepted: true, estimatedSlippage: 0.0018, request: body };
  }
}
