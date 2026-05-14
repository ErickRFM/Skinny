import 'package:flutter/material.dart';
import '../../../core/theme/neon_theme.dart';

class PortfolioCloneScreen extends StatelessWidget {
  const PortfolioCloneScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Portfolio Clone Control', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
            const SizedBox(height: 18),
            Expanded(
              child: Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.055), borderRadius: BorderRadius.circular(8), border: Border.all(color: neonCyan.withValues(alpha: 0.22))),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Text('Allocation', style: TextStyle(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 10),
                  const LinearProgressIndicator(value: 0.12, color: neonCyan, backgroundColor: Colors.white10),
                  const SizedBox(height: 22),
                  const Text('Risk Caps', style: TextStyle(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 10),
                  const LinearProgressIndicator(value: 0.38, color: neonMagenta, backgroundColor: Colors.white10),
                  const Spacer(),
                  Text('Copy trading remains dry-run until tenant permissions, suitability checks and kill switch allow live mirrored execution.', style: TextStyle(color: Colors.white.withValues(alpha: 0.68), height: 1.35)),
                ]),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}
