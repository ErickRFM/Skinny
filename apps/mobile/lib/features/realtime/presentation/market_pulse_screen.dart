import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/neon_theme.dart';
import 'realtime_widgets.dart';

class MarketPulseScreen extends ConsumerWidget {
  const MarketPulseScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Market Pulse', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
              const SizedBox(height: 14),
              const LiveTickerTape(),
              const SizedBox(height: 16),
              Expanded(
                child: Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.055),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: neonCyan.withValues(alpha: 0.22)),
                    boxShadow: [BoxShadow(color: neonMagenta.withValues(alpha: 0.08), blurRadius: 32)],
                  ),
                  child: const MarketPulseCard(),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
