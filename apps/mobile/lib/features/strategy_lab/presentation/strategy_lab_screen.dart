import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class StrategyLabScreen extends StatelessWidget {
  const StrategyLabScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Strategy Lab', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 16),
            Expanded(
              child: GridView.count(
                crossAxisCount: MediaQuery.sizeOf(context).width < 900 ? 1 : 3,
                crossAxisSpacing: 14,
                mainAxisSpacing: 14,
                childAspectRatio: 1.05,
                children: const [
                  _StrategyCard(name: 'Adaptive Trend AI', metric: 'Sharpe 1.84', accent: neonCyan),
                  _StrategyCard(name: 'Volatility Breakout', metric: 'Sortino 2.12', accent: neonMagenta),
                  _StrategyCard(name: 'Mean Reversion Guarded', metric: 'DD 6.4%', accent: neonViolet),
                ],
              ),
            ),
          ]),
        ),
      ),
    );
  }
}

class _StrategyCard extends StatelessWidget {
  const _StrategyCard({required this.name, required this.metric, required this.accent});
  final String name;
  final String metric;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.055), borderRadius: BorderRadius.circular(8), border: Border.all(color: accent.withValues(alpha: 0.22))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
        const SizedBox(height: 12),
        Text(metric, style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: accent)),
        const Spacer(),
        const Text('Walk-forward, Monte Carlo and stress testing enabled.', style: TextStyle(color: Colors.white70)),
      ]),
    );
  }
}
