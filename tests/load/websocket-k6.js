import ws from 'k6/ws';
import { check, sleep } from 'k6';

export const options = {
  vus: 25,
  duration: '30s'
};

export default function () {
  const url = __ENV.WEBSOCKET_URL || 'ws://localhost:3001/socket.io/?EIO=4&transport=websocket';
  const response = ws.connect(url, {}, function (socket) {
    socket.on('open', () => socket.send('40'));
    socket.setInterval(() => socket.ping(), 5000);
    socket.setTimeout(() => socket.close(), 10000);
  });
  check(response, { 'websocket upgrade accepted': (r) => r && r.status === 101 });
  sleep(1);
}
