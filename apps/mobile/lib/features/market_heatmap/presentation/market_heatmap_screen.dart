import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/neon_theme.dart';
import '../../realtime/data/realtime_market_client.dart';

class MarketHeatmapScreen extends ConsumerWidget {
  const MarketHeatmapScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final items = ref.watch(realtimeMarketProvider).valueOrNull ?? [];
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Market Heatmap', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 16),
            Expanded(
              child: GridView.count(
                crossAxisCount: MediaQuery.sizeOf(context).width < 760 ? 2 : 4,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                children: (items.isEmpty ? const [
                  RealtimeMarketState(symbol: 'BTC/USDT', price: 68000, change24h: 2.1, aiConfidence: 0.78, volatility: 0.4, sentiment: 0.6, risk: 'Controlled', signal: 'BUY'),
                  RealtimeMarketState(symbol: 'ETH/USDT', price: 3500, change24h: 1.1, aiConfidence: 0.62, volatility: 0.35, sentiment: 0.5, risk: 'Moderate', signal: 'HOLD')
                ] : items).map((item) {
                  final color = item.change24h >= 0 ? neonCyan : neonMagenta;
                  return Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(color: color.withValues(alpha: 0.09), borderRadius: BorderRadius.circular(8), border: Border.all(color: color.withValues(alpha: 0.3))),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(item.symbol, style: const TextStyle(fontWeight: FontWeight.w900)),
                      const Spacer(),
                      Text('${item.change24h >= 0 ? '+' : ''}${item.change24h.toStringAsFixed(2)}%', style: TextStyle(color: color, fontSize: 28, fontWeight: FontWeight.w900)),
                      Text('AI ${(item.aiConfidence * 100).round()}%  ${item.signal}', style: const TextStyle(color: Colors.white60)),
                    ]),
                  );
                }).toList(),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}
