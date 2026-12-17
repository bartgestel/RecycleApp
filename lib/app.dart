import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'theme/tokens.dart';
import 'theme/typography.dart';

class FestivalApp extends StatelessWidget {
  const FestivalApp({super.key, required this.router});

  final GoRouter router;

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Festival Recycle',
      debugShowCheckedModeBanner: false,
      routerConfig: router,
      theme: ThemeData(
        fontFamily: fontFamily,
        scaffoldBackgroundColor: AppColors.bg,
        colorScheme: ColorScheme.fromSeed(seedColor: AppColors.yellow, surface: AppColors.bg),
        splashFactory: NoSplash.splashFactory,
        textSelectionTheme: const TextSelectionThemeData(cursorColor: AppColors.ink, selectionColor: AppColors.yellow),
      ),
      builder: (context, child) {
        // Dynamic type is supported up to 130%. Rows grow instead of clipping.
        final mq = MediaQuery.of(context);
        return MediaQuery(
          data: mq.copyWith(textScaler: mq.textScaler.clamp(maxScaleFactor: 1.3)),
          // Material gives routes outside the tab shells (organizer, dev) the app text style.
          child: Material(type: MaterialType.transparency, child: child),
        );
      },
    );
  }
}
