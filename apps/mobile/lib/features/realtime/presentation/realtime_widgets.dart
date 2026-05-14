import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/neon_theme.dart';
import '../data/realtime_market_client.dart';

class LiveTickerTape extends ConsumerWidget {
  const LiveTickerTape({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(realtimeMarketProvider);
    return SizedBox(
      height: 42,
      child: state.when(
        data: (items) => ListView.separated(
          scrollDirection: Axis.horizontal,
          itemCount: items.length,
          separatorBuilder: (_, __) => const SizedBox(width: 10),
          itemBuilder: (context, index) {
            final item = items[index];
            final positive = item.change24h >= 0;
            return Container(
              width: 184,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.06),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: (positive ? neonCyan : neonMagenta).withValues(alpha: 0.28)),
              ),
              child: Row(
                children: [
                  Expanded(child: Text(item.symbol, style: const TextStyle(fontWeight: FontWeight.w800))),
                  Text(item.price.toStringAsFixed(item.price > 1000 ? 0 : 2)),
                  const SizedBox(width: 8),
                  Text('${positive ? '+' : ''}${item.change24h.toStringAsFixed(2)}%', style: TextStyle(color: positive ? neonCyan : neonMagenta)),
                ],
              ),
            );
          },
        ),
        loading: () => const LinearProgressIndicator(color: neonCyan),
        error: (_, __) => const Text('Realtime hub unavailable', style: TextStyle(color: neonMagenta)),
      ),
    );
  }
}

class MarketPulseCard extends ConsumerWidget {
  const MarketPulseCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(realtimeMarketProvider).valueOrNull;
    final confidence = state?.map((item) => item.aiConfidence).fold<double>(0, (sum, value) => sum + value) ?? 0;
    final count = state?.length ?? 1;
    final avgConfidence = confidence / count;
    final avgVolatility = (state?.map((item) => item.volatility).fold<double>(0, (sum, value) => sum + value) ?? 0) / count;
    final avgSentiment = (state?.map((item) => item.sentiment).fold<double>(0, (sum, value) => sum + value) ?? 0) / count;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(avgSentiment > 0.55 ? 'Market Mood: Bullish' : 'Market Mood: Neutral', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
        const SizedBox(height: 12),
        _Metric(label: 'AI Confidence', value: avgConfidence, color: neonCyan),
        _Metric(label: 'Volatility', value: avgVolatility, color: neonMagenta),
        _Metric(label: 'Sentiment', value: avgSentiment, color: neonViolet),
        const Spacer(),
        Text(
          avgVolatility > 0.62 ? 'Risk Level: Elevated. Suggested Exposure: Low' : 'Risk Level: Controlled. Suggested Exposure: Medium',
          style: TextStyle(color: Colors.white.withValues(alpha: 0.7), height: 1.25),
        ),
      ],
    );
  }
}

class _Metric extends StatelessWidget {
  const _Metric({required this.label, required this.value, required this.color});

  final String label;
  final double value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [Expanded(child: Text(label)), Text('${(value * 100).round()}%', style: TextStyle(color: color))]),
          const SizedBox(height: 5),
          LinearProgressIndicator(value: value < 0 ? 0 : value > 1 ? 1 : value, color: color, backgroundColor: Colors.white10),
        ],
      ),
    );
  }
}
