import 'package:flutter/material.dart';

/// Hand-mirrors apps/web/src/styles/tokens.css — small enough surface to
/// keep the two in sync manually. Black/white/grayscale only, rounded
/// corners, no color accents.
class AppColors {
  static const gray0 = Color(0xFFFFFFFF);
  static const gray50 = Color(0xFFFAFAFA);
  static const gray100 = Color(0xFFF2F2F2);
  static const gray200 = Color(0xFFE5E5E5);
  static const gray300 = Color(0xFFD4D4D4);
  static const gray500 = Color(0xFF737373);
  static const gray700 = Color(0xFF333333);
  static const gray900 = Color(0xFF0F0F0F);
  static const gray950 = Color(0xFF000000);
  static const danger = Color(0xFFB3261E);
}

class AppRadius {
  static const sm = 6.0;
  static const md = 10.0;
  static const lg = 16.0;
}

ThemeData buildAppTheme(Brightness brightness) {
  final isDark = brightness == Brightness.dark;
  final bg = isDark ? AppColors.gray950 : AppColors.gray0;
  final surface = isDark ? AppColors.gray900 : AppColors.gray0;
  final text = isDark ? AppColors.gray50 : AppColors.gray900;
  final border = isDark ? AppColors.gray700 : AppColors.gray200;
  final accent = isDark ? AppColors.gray0 : AppColors.gray900;
  final accentContrast = isDark ? AppColors.gray950 : AppColors.gray0;

  return ThemeData(
    brightness: brightness,
    scaffoldBackgroundColor: bg,
    colorScheme: ColorScheme(
      brightness: brightness,
      primary: accent,
      onPrimary: accentContrast,
      secondary: accent,
      onSecondary: accentContrast,
      error: AppColors.danger,
      onError: AppColors.gray0,
      surface: surface,
      onSurface: text,
    ),
    cardTheme: CardThemeData(
      color: surface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.lg),
        side: BorderSide(color: border),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surface,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.md),
        borderSide: BorderSide(color: border),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: accent,
        foregroundColor: accentContrast,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.md)),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: text,
        side: BorderSide(color: isDark ? AppColors.gray0 : AppColors.gray900),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.md)),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      ),
    ),
    useMaterial3: true,
  );
}
