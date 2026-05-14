import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

const neonCyan = Color(0xFF00F5FF);
const neonMagenta = Color(0xFFFF2BD6);
const neonViolet = Color(0xFF7C3DFF);
const abyss = Color(0xFF05070D);
const panel = Color(0xB8121724);

ThemeData buildNeonTheme() {
  final textTheme = GoogleFonts.interTextTheme().apply(
    bodyColor: Colors.white,
    displayColor: Colors.white,
  );

  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: abyss,
    colorScheme: const ColorScheme.dark(
      primary: neonCyan,
      secondary: neonMagenta,
      tertiary: neonViolet,
      surface: panel,
    ),
    textTheme: textTheme,
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white.withValues(alpha: 0.06),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: BorderSide.none),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: const BorderSide(color: neonCyan, width: 1.2),
      ),
    ),
  );
}
