import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/neon_theme.dart';
import '../../realtime/data/realtime_market_client.dart';
import '../../realtime/presentation/realtime_widgets.dart';

class AiCommandCenterScreen extends ConsumerWidget {
  const AiCommandCenterScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final market = ref.watch(realtimeMarketProvider).valueOrNull ?? [];
    final leader = market.isNotEmpty ? market.first : null;
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('AI Command Center', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
              const SizedBox(height: 12),
              const LiveTickerTape(),
              const SizedBox(height: 16),
              Expanded(
                child: GridView.count(
                  crossAxisCount: MediaQuery.sizeOf(context).width < 900 ? 1 : 3,
                  crossAxisSpacing: 14,
                  mainAxisSpacing: 14,
                  childAspectRatio: 1.22,
                  children: [
                    _GlassPanel(title: 'Market Regime', child: _BigStatus(value: leader?.change24h.isNegative == true ? 'Defensive' : 'Bullish Control', accent: neonCyan)),
                    _GlassPanel(title: 'AI Confidence', child: _SignalGauge(value: leader?.aiConfidence ?? 0.74, label: 'Master Ensemble')),
                    _GlassPanel(title: 'Sentiment Pulse', child: _SignalGauge(value: leader?.sentiment ?? 0.61, label: 'Weighted Social Momentum')),
                    const _GlassPanel(title: 'AI Insights Feed', child: _InsightFeed()),
                    _GlassPanel(title: 'Opportunity Stack', child: _OpportunityList(items: market.map((item) => '${item.symbol} ${item.signal} ${(item.aiConfidence * 100).round()}%').toList())),
                    _GlassPanel(title: 'Adaptive Risk', child: _SignalGauge(value: 1 - (leader?.volatility ?? 0.42), label: 'Exposure Quality')),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _GlassPanel extends StatelessWidget {
  const _GlassPanel({required this.title, required this.child});
  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.055),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: neonCyan.withValues(alpha: 0.16)),
        boxShadow: [BoxShadow(color: neonViolet.withValues(alpha: 0.08), blurRadius: 30)],
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(height: 14),
        Expanded(child: child),
      ]),
    );
  }
}

class _BigStatus extends StatelessWidget {
  const _BigStatus({required this.value, required this.accent});
  final String value;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.centerLeft,
      child: Text(value, style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: accent, height: 1.05)),
    );
  }
}

class _SignalGauge extends StatelessWidget {
  const _SignalGauge({required this.value, required this.label});
  final double value;
  final String label;

  @override
  Widget build(BuildContext context) {
    final clamped = value.clamp(0, 1).toDouble();
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('${(clamped * 100).round()}%', style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w900)),
      const SizedBox(height: 10),
      LinearProgressIndicator(value: clamped, color: neonCyan, backgroundColor: Colors.white10),
      const SizedBox(height: 10),
      Text(label, style: TextStyle(color: Colors.white.withValues(alpha: 0.66))),
    ]);
  }
}

class _InsightFeed extends StatelessWidget {
  const _InsightFeed();

  @override
  Widget build(BuildContext context) {
    const insights = [
      'BTC momentum positive; volatility requires medium exposure.',
      'Social hype elevated. Manipulation watch active.',
      'Liquidity acceptable; execution throttling remains enabled.',
    ];
    return Column(
      children: insights.map((item) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Text(item, style: TextStyle(color: Colors.white.withValues(alpha: 0.72), height: 1.25)),
      )).toList(),
    );
  }
}

class _OpportunityList extends StatelessWidget {
  const _OpportunityList({required this.items});
  final List<String> items;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: (items.isEmpty ? ['BTC/USDT BUY 78%', 'ETH/USDT HOLD 62%'] : items)
          .map((item) => Padding(
                padding: const EdgeInsets.only(bottom: 9),
                child: Row(children: [Expanded(child: Text(item)), const Icon(Icons.bolt, color: neonMagenta, size: 18)]),
              ))
          .toList(),
    );
  }
}
