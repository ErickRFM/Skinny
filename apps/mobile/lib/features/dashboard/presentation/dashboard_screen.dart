import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphor_flutter/phosphor_flutter.dart';
import '../../../core/theme/neon_theme.dart';
import '../../realtime/presentation/realtime_widgets.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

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
              const _TopBar(),
              const SizedBox(height: 18),
              const LiveTickerTape(),
              const SizedBox(height: 14),
              Expanded(
                child: GridView.count(
                  crossAxisCount: compact ? 1 : 3,
                  mainAxisSpacing: 14,
                  crossAxisSpacing: 14,
                  childAspectRatio: compact ? 1.55 : 1.12,
                  children: const [
                    _AiBrief(),
                    _MarketPulse(),
                    _RiskCore(),
                    _SignalsPanel(),
                    _CopilotPanel(),
                    _PortfolioPanel(),
                  ],
                ),
              )
            ],
          ),
        ),
      ),
    );
  }
}

class _TopBar extends StatelessWidget {
  const _TopBar();

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Text('NeonFin AI', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
        const Spacer(),
        IconButton(onPressed: () => context.go('/ai-command'), tooltip: 'AI Command', icon: const Icon(PhosphorIconsRegular.sparkle, color: neonViolet)),
        IconButton(onPressed: () => context.go('/market-heatmap'), tooltip: 'Heatmap', icon: const Icon(PhosphorIconsRegular.squaresFour, color: neonCyan)),
        IconButton(onPressed: () => context.go('/strategy-lab'), tooltip: 'Strategy Lab', icon: const Icon(PhosphorIconsRegular.flask, color: neonMagenta)),
        IconButton(onPressed: () => context.go('/strategy-marketplace'), tooltip: 'Marketplace', icon: const Icon(PhosphorIconsRegular.storefront, color: neonCyan)),
        IconButton(onPressed: () => context.go('/social-trading'), tooltip: 'Social Trading', icon: const Icon(PhosphorIconsRegular.usersThree, color: neonViolet)),
        IconButton(onPressed: () => context.go('/trust-center'), tooltip: 'Trust Center', icon: const Icon(PhosphorIconsRegular.vault, color: neonCyan)),
        IconButton(onPressed: () => context.go('/risk-matrix'), tooltip: 'Risk', icon: const Icon(PhosphorIconsRegular.shieldWarning, color: neonMagenta)),
        IconButton(onPressed: () => context.go('/execution-monitor'), tooltip: 'Execution', icon: const Icon(PhosphorIconsRegular.activity, color: neonCyan)),
      ],
    );
  }
}

class _NeonPanel extends StatelessWidget {
  const _NeonPanel({required this.title, required this.child, this.icon});

  final String title;
  final Widget child;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.055),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
        boxShadow: [BoxShadow(color: neonCyan.withValues(alpha: 0.08), blurRadius: 26)],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [if (icon != null) Icon(icon, size: 18, color: neonCyan), if (icon != null) const SizedBox(width: 8), Text(title, style: const TextStyle(fontWeight: FontWeight.w700))]),
          const SizedBox(height: 14),
          Expanded(child: child),
        ],
      ),
    );
  }
}

class _AiBrief extends StatelessWidget {
  const _AiBrief();

  @override
  Widget build(BuildContext context) {
    return const _NeonPanel(
      title: 'AI Brief',
      icon: PhosphorIconsRegular.brain,
      child: MarketPulseCard(),
    );
  }
}

class _MarketPulse extends StatelessWidget {
  const _MarketPulse();

  @override
  Widget build(BuildContext context) {
    return _NeonPanel(
      title: 'Live Market Pulse',
      icon: PhosphorIconsRegular.chartLineUp,
      child: LineChart(
        LineChartData(
          gridData: FlGridData(show: true, drawVerticalLine: false, getDrawingHorizontalLine: (_) => FlLine(color: Colors.white10)),
          titlesData: const FlTitlesData(show: false),
          borderData: FlBorderData(show: false),
          lineBarsData: [
            LineChartBarData(
              spots: const [FlSpot(0, 2), FlSpot(1, 2.4), FlSpot(2, 2.2), FlSpot(3, 3.1), FlSpot(4, 2.9), FlSpot(5, 3.6)],
              isCurved: true,
              color: neonCyan,
              barWidth: 3,
              dotData: const FlDotData(show: false),
            )
          ],
        ),
      ),
    );
  }
}

class _RiskCore extends StatelessWidget {
  const _RiskCore();

  @override
  Widget build(BuildContext context) {
    return const _NeonPanel(
      title: 'Risk Core',
      icon: PhosphorIconsRegular.shieldCheck,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Capital preservation: ON', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: neonCyan)),
          SizedBox(height: 10),
          Text('Exposure 34%'),
          Text('Volatility breaker armed'),
          Text('Emergency shutdown ready'),
        ],
      ),
    );
  }
}

class _SignalsPanel extends StatelessWidget {
  const _SignalsPanel();

  @override
  Widget build(BuildContext context) {
    return _NeonPanel(
      title: 'Top Signals',
      icon: PhosphorIconsRegular.lightning,
      child: Column(
        children: ['BTC/USDT  BUY  82%', 'ETH/USDT  HOLD  61%', 'SOL/USDT  WATCH  57%']
            .map((item) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Row(children: [Expanded(child: Text(item)), const Icon(PhosphorIconsRegular.arrowRight, size: 16, color: neonMagenta)]),
                ))
            .toList(),
      ),
    );
  }
}

class _CopilotPanel extends StatelessWidget {
  const _CopilotPanel();

  @override
  Widget build(BuildContext context) {
    return _NeonPanel(
      title: 'AI Copilot',
      icon: PhosphorIconsRegular.chatsCircle,
      child: Text(
        'Mercado altamente activo. La IA recomienda evitar sobreexposicion hasta confirmar volumen sostenido.',
        style: TextStyle(color: Colors.white.withValues(alpha: 0.72), height: 1.35),
      ),
    );
  }
}

class _PortfolioPanel extends StatelessWidget {
  const _PortfolioPanel();

  @override
  Widget build(BuildContext context) {
    return const _NeonPanel(
      title: 'Portfolio Intelligence',
      icon: PhosphorIconsRegular.wallet,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('\$128,430', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900)),
          Text('+4.8% this cycle', style: TextStyle(color: neonCyan)),
          SizedBox(height: 12),
          Text('Sharpe 1.42  |  Drawdown 5.6%'),
        ],
      ),
    );
  }
}
