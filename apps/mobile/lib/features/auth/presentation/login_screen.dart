import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/neon_theme.dart';

class LoginScreen extends StatelessWidget {
  const LoginScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: DecoratedBox(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment.topRight,
            radius: 1.2,
            colors: [Color(0x332BFFF4), abyss],
          ),
        ),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text('NeonFin AI', style: Theme.of(context).textTheme.displaySmall?.copyWith(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 8),
                  Text('Trading intelligence with risk-first automation.', style: TextStyle(color: Colors.white.withValues(alpha: 0.72))),
                  const SizedBox(height: 28),
                  const TextField(decoration: InputDecoration(labelText: 'Email')),
                  const SizedBox(height: 14),
                  const TextField(obscureText: true, decoration: InputDecoration(labelText: 'Password')),
                  const SizedBox(height: 18),
                  FilledButton(
                    onPressed: () => context.go('/'),
                    style: FilledButton.styleFrom(
                      minimumSize: const Size.fromHeight(52),
                      backgroundColor: neonCyan,
                      foregroundColor: Colors.black,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                    ),
                    child: const Text('Enter Command Center'),
                  ),
                  const SizedBox(height: 14),
                  Text('2FA, biometrics and device intelligence ready for integration.', style: TextStyle(color: Colors.white.withValues(alpha: 0.52))),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
