import 'package:go_router/go_router.dart';
import '../../features/auth/presentation/login_screen.dart';
import '../../features/dashboard/presentation/dashboard_screen.dart';
import '../../features/ai_command_center/presentation/ai_command_center_screen.dart';
import '../../features/execution_monitor/presentation/execution_monitor_screen.dart';
import '../../features/market_heatmap/presentation/market_heatmap_screen.dart';
import '../../features/realtime/presentation/market_pulse_screen.dart';
import '../../features/risk_matrix/presentation/risk_matrix_screen.dart';
import '../../features/strategy_lab/presentation/strategy_lab_screen.dart';
import '../../features/social_trading/presentation/social_trading_screen.dart';
import '../../features/strategy_marketplace/presentation/strategy_marketplace_screen.dart';
import '../../features/trader_profile/presentation/trader_profile_screen.dart';
import '../../features/portfolio_clone/presentation/portfolio_clone_screen.dart';
import '../../features/trust_center/presentation/trust_center_screen.dart';

final appRouter = GoRouter(
  initialLocation: '/login',
  routes: [
    GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
    GoRoute(path: '/', builder: (context, state) => const DashboardScreen()),
    GoRoute(path: '/market-pulse', builder: (context, state) => const MarketPulseScreen()),
    GoRoute(path: '/ai-command', builder: (context, state) => const AiCommandCenterScreen()),
    GoRoute(path: '/strategy-lab', builder: (context, state) => const StrategyLabScreen()),
    GoRoute(path: '/risk-matrix', builder: (context, state) => const RiskMatrixScreen()),
    GoRoute(path: '/execution-monitor', builder: (context, state) => const ExecutionMonitorScreen()),
    GoRoute(path: '/market-heatmap', builder: (context, state) => const MarketHeatmapScreen()),
    GoRoute(path: '/social-trading', builder: (context, state) => const SocialTradingScreen()),
    GoRoute(path: '/strategy-marketplace', builder: (context, state) => const StrategyMarketplaceScreen()),
    GoRoute(path: '/trader-profile', builder: (context, state) => const TraderProfileScreen()),
    GoRoute(path: '/portfolio-clone', builder: (context, state) => const PortfolioCloneScreen()),
    GoRoute(path: '/trust-center', builder: (context, state) => const TrustCenterScreen()),
  ],
);
