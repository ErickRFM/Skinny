import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class ExecutionMonitorScreen extends StatelessWidget {
  const ExecutionMonitorScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const rows = [
      ['BTC/USDT', 'REJECTED', 'kill_switch_enabled'],
      ['ETH/USDT', 'DRY RUN', 'submitted simulation'],
      ['SOL/USDT', 'VALIDATED', 'throttle ok'],
    ];
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Live Execution Monitor', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.separated(
                itemCount: rows.length,
                separatorBuilder: (_, __) => const SizedBox(height: 10),
                itemBuilder: (context, index) {
                  final row = rows[index];
                  final danger = row[1] == 'REJECTED';
                  return Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.055), borderRadius: BorderRadius.circular(8), border: Border.all(color: (danger ? neonMagenta : neonCyan).withValues(alpha: 0.24))),
                    child: Row(children: [
                      Expanded(child: Text(row[0], style: const TextStyle(fontWeight: FontWeight.w900))),
                      Text(row[1], style: TextStyle(color: danger ? neonMagenta : neonCyan, fontWeight: FontWeight.w900)),
                      const SizedBox(width: 18),
                      Text(row[2], style: const TextStyle(color: Colors.white60)),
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
