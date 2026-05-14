import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class TraderProfileScreen extends StatelessWidget {
  const TraderProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Trader Profile', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.055), borderRadius: BorderRadius.circular(8), border: Border.all(color: neonCyan.withValues(alpha: 0.24))),
              child: const Row(children: [
                CircleAvatar(radius: 34, backgroundColor: neonViolet),
                SizedBox(width: 14),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('Creator Quant', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900)), Text('Risk-adjusted rank #7  |  Verified creator', style: TextStyle(color: Colors.white70))])),
                Text('Copy', style: TextStyle(color: neonCyan, fontWeight: FontWeight.w900)),
              ]),
            ),
            const SizedBox(height: 14),
            const Expanded(child: _StatsGrid()),
          ]),
        ),
      ),
    );
  }
}

class _StatsGrid extends StatelessWidget {
  const _StatsGrid();

  @override
  Widget build(BuildContext context) {
    final stats = [('Sharpe', '2.14'), ('Max DD', '7.1%'), ('Consistency', '88%'), ('Followers', '12.4K')];
    return GridView.count(
      crossAxisCount: MediaQuery.sizeOf(context).width < 760 ? 2 : 4,
      mainAxisSpacing: 12,
      crossAxisSpacing: 12,
      children: stats.map((stat) => Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.045), borderRadius: BorderRadius.circular(8), border: Border.all(color: neonMagenta.withValues(alpha: 0.18))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(stat.$1), const Spacer(), Text(stat.$2, style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: neonCyan))]),
      )).toList(),
    );
  }
}
