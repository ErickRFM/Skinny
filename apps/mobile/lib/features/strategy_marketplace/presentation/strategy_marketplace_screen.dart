import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class StrategyMarketplaceScreen extends StatelessWidget {
  const StrategyMarketplaceScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final cards = [
      ('Adaptive Trend AI', 'Verified', 'Sharpe 2.14', neonCyan),
      ('Liquidity Scalper', 'Beta', 'DD 4.8%', neonMagenta),
      ('Sentiment Breakout', 'AI Pick', 'PF 1.92', neonViolet),
    ];
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Strategy Marketplace', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 16),
            Expanded(
              child: GridView.count(
                crossAxisCount: MediaQuery.sizeOf(context).width < 850 ? 1 : 3,
                mainAxisSpacing: 14,
                crossAxisSpacing: 14,
                childAspectRatio: 1.02,
                children: cards.map((card) => Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.055), borderRadius: BorderRadius.circular(8), border: Border.all(color: card.$4.withValues(alpha: 0.24))),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(card.$1, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 10),
                    Text(card.$2, style: TextStyle(color: card.$4, fontWeight: FontWeight.w800)),
                    const Spacer(),
                    Text(card.$3, style: TextStyle(fontSize: 30, fontWeight: FontWeight.w900, color: card.$4)),
                    const Text('Licensed strategy with revenue share and version control.', style: TextStyle(color: Colors.white60)),
                  ]),
                )).toList(),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}
