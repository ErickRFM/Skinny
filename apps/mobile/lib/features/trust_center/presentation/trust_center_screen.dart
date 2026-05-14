import 'package:flutter/material.dart';
import 'package:phosphor_flutter/phosphor_flutter.dart';
import '../../../core/theme/neon_theme.dart';

class TrustCenterScreen extends StatelessWidget {
  const TrustCenterScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final compact = MediaQuery.sizeOf(context).width < 820;
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Financial Trust Center', style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w900)),
              const SizedBox(height: 14),
              Expanded(
                child: GridView.count(
                  crossAxisCount: compact ? 1 : 3,
                  mainAxisSpacing: 14,
                  crossAxisSpacing: 14,
                  childAspectRatio: compact ? 1.55 : 1.05,
                  children: const [
                    _TrustPanel(
                      title: 'Ledger Integrity',
                      icon: PhosphorIconsRegular.bookOpenText,
                      accent: neonCyan,
                      children: ['Double-entry balanced', 'Append-only records', 'Reversal by compensation'],
                    ),
                    _TrustPanel(
                      title: 'Withdrawal Shield',
                      icon: PhosphorIconsRegular.shieldChevron,
                      accent: neonMagenta,
                      children: ['Velocity checks active', 'Device trust 92%', 'Manual review lane armed'],
                    ),
                    _TrustPanel(
                      title: 'Treasury Health',
                      icon: PhosphorIconsRegular.vault,
                      accent: neonViolet,
                      children: ['Reserve ratio 1.08x', 'Hot wallet limited', 'Cold custody ready'],
                    ),
                    _TimelinePanel(),
                    _DevicesPanel(),
                    _AuditPanel(),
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

class _TrustPanel extends StatelessWidget {
  const _TrustPanel({required this.title, required this.icon, required this.accent, required this.children});

  final String title;
  final IconData icon;
  final Color accent;
  final List<String> children;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.055),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: accent.withValues(alpha: 0.22)),
        boxShadow: [BoxShadow(color: accent.withValues(alpha: 0.08), blurRadius: 28)],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [Icon(icon, color: accent, size: 19), const SizedBox(width: 8), Expanded(child: Text(title, style: const TextStyle(fontWeight: FontWeight.w900)))]),
          const SizedBox(height: 14),
          ...children.map((item) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Row(children: [Icon(PhosphorIconsRegular.checkCircle, size: 16, color: accent), const SizedBox(width: 8), Expanded(child: Text(item, style: const TextStyle(color: Colors.white70)))]),
              )),
        ],
      ),
    );
  }
}

class _TimelinePanel extends StatelessWidget {
  const _TimelinePanel();

  @override
  Widget build(BuildContext context) {
    const events = ['Deposit confirmed', 'Ledger journal posted', 'Wallet snapshot emitted', 'Reconciliation passed'];
    return _TrustPanel(title: 'Financial Replay', icon: PhosphorIconsRegular.clockCounterClockwise, accent: neonCyan, children: events);
  }
}

class _DevicesPanel extends StatelessWidget {
  const _DevicesPanel();

  @override
  Widget build(BuildContext context) {
    return const _TrustPanel(
      title: 'Trusted Devices',
      icon: PhosphorIconsRegular.devices,
      accent: neonMagenta,
      children: ['Desktop terminal verified', 'Mobile biometric enabled', 'New device cooldown on'],
    );
  }
}

class _AuditPanel extends StatelessWidget {
  const _AuditPanel();

  @override
  Widget build(BuildContext context) {
    return const _TrustPanel(
      title: 'Audit Chain',
      icon: PhosphorIconsRegular.fingerprint,
      accent: neonViolet,
      children: ['HMAC-ready reports', 'Event lineage preserved', 'Forensic reconstruction ready'],
    );
  }
}
