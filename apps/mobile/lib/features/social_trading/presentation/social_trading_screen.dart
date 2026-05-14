import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class SocialTradingScreen extends StatelessWidget {
  const SocialTradingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const feed = [
      ['AI Copilot', 'BTC risk controlled. Liquidity acceptable.'],
      ['Creator Quant', 'Published Adaptive Trend AI v2.'],
      ['Copy Desk', '42 portfolios mirrored with low slippage.'],
    ];
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Social Trading Nexus', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.separated(
                itemCount: feed.length,
                separatorBuilder: (_, __) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final item = feed[index];
                  return Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.055), borderRadius: BorderRadius.circular(8), border: Border.all(color: neonCyan.withValues(alpha: 0.18))),
                    child: Row(children: [
                      Container(width: 42, height: 42, decoration: BoxDecoration(shape: BoxShape.circle, color: neonViolet.withValues(alpha: 0.18), border: Border.all(color: neonViolet))),
                      const SizedBox(width: 12),
                      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(item[0], style: const TextStyle(fontWeight: FontWeight.w900)), Text(item[1], style: const TextStyle(color: Colors.white70))])),
                      const Icon(Icons.auto_graph, color: neonCyan),
                    ]),
                  );
                },
              ),
            ),
          ]),
        ),
      ),
    );
  }
}
