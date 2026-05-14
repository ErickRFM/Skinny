import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class RiskMatrixScreen extends StatelessWidget {
  const RiskMatrixScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final cells = ['Exposure', 'Correlation', 'Volatility', 'Liquidity', 'AI Confidence', 'Manipulation'];
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Risk Matrix', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 16),
            Expanded(
              child: GridView.count(
                crossAxisCount: MediaQuery.sizeOf(context).width < 800 ? 2 : 3,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                children: cells.asMap().entries.map((entry) {
                  final value = 0.28 + entry.key * 0.09;
                  final color = value > 0.65 ? neonMagenta : neonCyan;
                  return Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(color: color.withValues(alpha: 0.08), borderRadius: BorderRadius.circular(8), border: Border.all(color: color.withValues(alpha: 0.28))),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(entry.value, style: const TextStyle(fontWeight: FontWeight.w800)),
                      const Spacer(),
                      Text('${(value * 100).round()}%', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w900, color: color)),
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
