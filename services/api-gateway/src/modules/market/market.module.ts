import { Module } from '@nestjs/common';
import { redisProvider } from '../../common/redis.provider';
import { MarketController } from './market.controller';
import { MarketGateway } from './market.gateway';
import { MarketService } from './market.service';

@Module({
  controllers: [MarketController],
  providers: [MarketService, MarketGateway, redisProvider]
})
export class MarketModule {}
