const backoffBase = Duration(seconds: 2);
const backoffMax = Duration(minutes: 1);

/// Exponential backoff: 2s, 4s, 8s ... capped at one minute. [attempt] starts at 1.
Duration backoffDelay(int attempt, {Duration base = backoffBase, Duration max = backoffMax}) {
  final ms = base.inMilliseconds * (1 << (attempt - 1).clamp(0, 20));
  return Duration(milliseconds: ms > max.inMilliseconds ? max.inMilliseconds : ms);
}
