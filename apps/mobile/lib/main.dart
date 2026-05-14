import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/router/app_router.dart';
import 'core/theme/neon_theme.dart';

void main() {
  runApp(const ProviderScope(child: NeonFintechApp()));
}

class NeonFintechApp extends StatelessWidget {
  const NeonFintechApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'NeonFin AI',
      debugShowCheckedModeBanner: false,
      theme: buildNeonTheme(),
      routerConfig: appRouter,
    );
  }
}
