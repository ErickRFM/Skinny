import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RiskService } from './risk.service';

@ApiTags('risk')
@Controller('risk')
export class RiskController {
  constructor(private readonly risk: RiskService) {}

  @Get('profile')
  profile() {
    return this.risk.profile();
  }

  @Post('evaluate')
  evaluate(@Body() body: { signalConfidence: number; volatility: number; exposure: number }) {
    return this.risk.evaluate(body.signalConfidence, body.volatility, body.exposure);
  }

  @Post('emergency-shutdown')
  emergencyShutdown() {
    return { status: 'armed', action: 'all_bots_paused', timestamp: new Date().toISOString() };
  }
}
