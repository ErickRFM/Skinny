import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MarketService } from './market.service';

@ApiTags('market')
@Controller('market')
export class MarketController {
  constructor(private readonly market: MarketService) {}

  @Get('overview')
  overview() {
    return this.market.overview();
  }

  @Get('heatmap')
  heatmap() {
    return this.market.heatmap();
  }
}
