import { OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { MarketService } from './market.service';

@WebSocketGateway({ namespace: 'market', cors: { origin: true, credentials: true } })
export class MarketGateway implements OnModuleInit {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly market: MarketService) {}

  onModuleInit() {
    setInterval(() => {
      this.server.emit('market.pulse', this.market.overview());
    }, 5000);
  }
}
