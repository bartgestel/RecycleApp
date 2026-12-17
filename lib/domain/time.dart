// Festival local time helpers. The festival runs in Europe/Amsterdam summer time (UTC+2).
// Times are formatted with a fixed offset so the output never depends on the device time zone.

const festivalUtcOffset = Duration(hours: 2);

const _days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

DateTime _local(DateTime t) => t.toUtc().add(festivalUtcOffset);

String _pad(int n) => n.toString().padLeft(2, '0');

/// "17:24"
String formatTime(DateTime t) {
  final d = _local(t);
  return '${_pad(d.hour)}:${_pad(d.minute)}';
}

/// "Sat"
String formatDay(DateTime t) => _days[_local(t).weekday - 1];

/// "Sat 14:20"
String formatDayTime(DateTime t) => '${formatDay(t)} ${formatTime(t)}';

/// "2027-07-17" in festival local time.
String localDate(DateTime t) {
  final d = _local(t);
  return '${d.year}-${_pad(d.month)}-${_pad(d.day)}';
}

int minutesBetween(DateTime from, DateTime to) => (to.difference(from).inSeconds / 60).round();

/// "5 min ago", "1 h ago"
String agoLabel(DateTime at, DateTime now) {
  final m = minutesBetween(at, now).clamp(0, 1 << 30);
  if (m < 1) return 'just now';
  if (m < 60) return '$m min ago';
  return '${m ~/ 60} h ago';
}
