import 'dart:async';
import 'dart:math';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;

const _defaultHubUrl = String.fromEnvironment('WEBSOCKET_HUB_URL', defaultValue: 'http://localhost:3001');

class RealtimeMarketState {
  const RealtimeMarketState({
    required this.symbol,
    required this.price,
    required this.change24h,
    required this.aiConfidence,
    required this.volatility,
    required this.sentiment,
    required this.risk,
    required this.signal,
  });

  final String symbol;
  final double price;
  final double change24h;
  final double aiConfidence;
  final double volatility;
  final double sentiment;
  final String risk;
  final String signal;
}

final realtimeMarketProvider = StreamProvider<List<RealtimeMarketState>>((ref) {
  final controller = StreamController<List<RealtimeMarketState>>();
  final latest = <String, RealtimeMarketState>{
    'BTC/USDT': const RealtimeMarketState(symbol: 'BTC/USDT', price: 68420, change24h: 2.4, aiConfidence: 0.78, volatility: 0.42, sentiment: 0.66, risk: 'Controlled', signal: 'BUY'),
    'ETH/USDT': const RealtimeMarketState(symbol: 'ETH/USDT', price: 3580, change24h: 1.2, aiConfidence: 0.64, volatility: 0.36, sentiment: 0.58, risk: 'Moderate', signal: 'HOLD'),
    'SOL/USDT': const RealtimeMarketState(symbol: 'SOL/USDT', price: 162, change24h: -0.8, aiConfidence: 0.55, volatility: 0.59, sentiment: 0.44, risk: 'Elevated', signal: 'WATCH'),
  };

  late Timer fallbackPulse;
  final socket = io.io(
    _defaultHubUrl,
    io.OptionBuilder()
        .setTransports(['websocket'])
        .enableReconnection()
        .setAuth({'token': 'dev-terminal'})
        .build(),
  );

  void emit() => controller.add(latest.values.toList());

  socket.onConnect((_) {
    socket.emit('subscribe', 'market:global');
    emit();
  });

  socket.on('market.ticker.updated', (event) {
    final payload = event['payload'] as Map?;
    if (payload == null) return;
    final symbol = '${payload['symbol']}';
    final price = (payload['price'] as num?)?.toDouble();
    if (price == null) return;
    final previous = latest[symbol];
    latest[symbol] = RealtimeMarketState(
      symbol: symbol,
      price: price,
      change24h: (payload['change24h'] as num?)?.toDouble() ?? previous?.change24h ?? 0,
      aiConfidence: previous?.aiConfidence ?? 0.62,
      volatility: previous?.volatility ?? 0.4,
      sentiment: previous?.sentiment ?? 0.5,
      risk: previous?.risk ?? 'Controlled',
      signal: previous?.signal ?? 'WATCH',
    );
    emit();
  });

  socket.on('signal.generated', (event) {
    final payload = event['payload'] as Map?;
    if (payload == null) return;
    final symbol = '${payload['symbol']}';
    final previous = latest[symbol];
    if (previous == null) return;
    latest[symbol] = RealtimeMarketState(
      symbol: symbol,
      price: previous.price,
      change24h: previous.change24h,
      aiConfidence: (payload['confidence'] as num?)?.toDouble() ?? previous.aiConfidence,
      volatility: previous.volatility,
      sentiment: previous.sentiment,
      risk: '${payload['risk'] ?? previous.risk}',
      signal: '${payload['signal'] ?? previous.signal}'.toUpperCase(),
    );
    emit();
  });

  fallbackPulse = Timer.periodic(const Duration(seconds: 2), (_) {
    final random = Random();
    for (final entry in latest.entries.toList()) {
      final price = entry.value.price * (1 + (random.nextDouble() - 0.48) * 0.002);
      latest[entry.key] = RealtimeMarketState(
        symbol: entry.value.symbol,
        price: price,
        change24h: entry.value.change24h + (random.nextDouble() - 0.5) * 0.08,
        aiConfidence: (entry.value.aiConfidence + (random.nextDouble() - 0.5) * 0.02).clamp(0.35, 0.94),
        volatility: (entry.value.volatility + (random.nextDouble() - 0.5) * 0.03).clamp(0.12, 0.88),
        sentiment: (entry.value.sentiment + (random.nextDouble() - 0.5) * 0.03).clamp(0.1, 0.9),
        risk: entry.value.risk,
        signal: entry.value.signal,
      );
    }
    emit();
  });

  ref.onDispose(() {
    fallbackPulse.cancel();
    socket.dispose();
    controller.close();
  });

  emit();
  return controller.stream;
});
