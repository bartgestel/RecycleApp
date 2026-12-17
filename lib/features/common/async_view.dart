import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../ui/state_views.dart';

/// Shows data when there is any (also the last cached value after an error), a calm inline
/// error, or a loading card. Never blocks the rest of the screen.
class AsyncView<T> extends StatelessWidget {
  const AsyncView({
    super.key,
    required this.value,
    required this.builder,
    this.errorMessage = 'Could not load this right now.',
    this.onRetry,
    this.loading = const LoadingCard(),
  });

  final AsyncValue<T> value;
  final Widget Function(T data) builder;
  final String errorMessage;
  final VoidCallback? onRetry;
  final Widget loading;

  @override
  Widget build(BuildContext context) {
    final data = value.value;
    if (data != null) {
      if (!value.hasError) return builder(data);
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          ErrorCard(message: errorMessage, onRetry: onRetry),
          builder(data),
        ],
      );
    }
    if (value.hasError) return ErrorCard(message: errorMessage, onRetry: onRetry);
    return loading;
  }
}
