import 'types.dart';

/// A queue of 3 minutes or less counts as short.
const shortQueueMinutes = 3;

String stationRowSubtitle(Station s) {
  final parts = ['${s.walkMinutes} min', 'open until ${s.closesAt}'];
  if (s.queueMinutes <= shortQueueMinutes) parts.add('short queue');
  return parts.join(' · ');
}

String queueLabel(Station s) {
  if (!s.open) return 'Closed right now';
  if (s.queueMinutes <= shortQueueMinutes) return 'Short queue, about ${s.queueMinutes} min';
  return 'Queue about ${s.queueMinutes} min';
}
