// The demo runs at a fixed moment on festival Saturday so the mock data matches the designs.
// Build with --dart-define=REAL_CLOCK=true to use the device clock.

final demoNow = DateTime.utc(2027, 7, 17, 15, 20); // Sat 17:20 festival time

/// The festival has ended after the Sunday draw.
final festivalEnd = DateTime.utc(2027, 7, 18, 19); // Sun 21:00 festival time

const _realClock = bool.fromEnvironment('REAL_CLOCK');

typedef Clock = DateTime Function();

DateTime systemClock() => _realClock ? DateTime.now().toUtc() : demoNow;

bool festivalEnded(DateTime at) => !at.isBefore(festivalEnd);
