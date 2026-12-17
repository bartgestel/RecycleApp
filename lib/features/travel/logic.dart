// Pure helpers for the travel screens. No widgets, no data fetching, unit tested.
import '../../domain/time.dart';
import '../../domain/types.dart';

const _longDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/// Rain chance from which we tell people to bring a jacket.
const rainAlertPercent = 40;

/// Walk from the camping and stages to the shuttle at Gate B.
const walkToShuttleMin = 20;

/// The home reminder goes off this long before you need to leave.
const remindBeforeMin = 10;

/// Shuttle ride from Gate B to the train station.
const shuttleRideMin = 15;

/// "Saturday" for a local date "2027-07-17".
String longDay(String date) => _longDays[DateTime.parse('${date}T12:00:00Z').weekday - 1];

enum WeatherKind { sun, partly, cloud, fog, rain, snow, storm }

/// Groups WMO weather codes (as used by Open-Meteo) into what we show.
WeatherKind weatherKind(int code) {
  if (code <= 1) return WeatherKind.sun;
  if (code == 2) return WeatherKind.partly;
  if (code == 3) return WeatherKind.cloud;
  if (code == 45 || code == 48) return WeatherKind.fog;
  if ((code >= 71 && code <= 77) || code == 85 || code == 86) return WeatherKind.snow;
  if (code >= 95) return WeatherKind.storm;
  return WeatherKind.rain;
}

const _kindWords = {
  WeatherKind.sun: 'sunny',
  WeatherKind.partly: 'partly cloudy',
  WeatherKind.cloud: 'cloudy',
  WeatherKind.fog: 'foggy',
  WeatherKind.rain: 'rainy',
  WeatherKind.snow: 'snowy',
  WeatherKind.storm: 'stormy',
};

/// "21° and sunny, no rain" or "18° and rainy, 60% rain"
String weatherSummary(WeatherDay day) {
  final rain = day.rainProbability < 20 ? 'no rain' : '${day.rainProbability}% rain';
  return '${day.tempMax}° and ${_kindWords[weatherKind(day.code)]}, $rain';
}

/// Rounds a moment to the nearest whole hour, for example 11:58 becomes 12:00.
DateTime roundToHour(DateTime t) {
  const hour = 3600000;
  return DateTime.fromMillisecondsSinceEpoch((t.millisecondsSinceEpoch / hour).round() * hour, isUtc: true);
}

/// "Sat 12:00 · 21° and sunny, no rain", for when the first trip arrives.
String? arrivalWeatherLine(Trip trip, List<WeatherDay> forecast) {
  final at = roundToHour(trip.arrive);
  final day = forecast.where((d) => d.date == localDate(at)).firstOrNull;
  if (day == null) return null;
  return '${formatDay(at)} ${formatTime(at)} · ${weatherSummary(day)}';
}

/// "11:12 to 11:58"
String tripTitle(Trip trip) => '${formatTime(trip.depart)} to ${formatTime(trip.arrive)}';

/// "46 min · NS Sprinter + shuttle, 1 change". As in the design, the change count is only added
/// to NS journeys: 9292 already describes every leg in its legs text.
String tripSubtitle(Trip trip) {
  final changes = trip.changes == 0 || trip.source != TransitSource.ns
      ? ''
      : ', ${trip.changes} ${trip.changes == 1 ? 'change' : 'changes'}';
  return '${trip.durationMin} min · ${trip.legs}$changes';
}

/// The rainiest day from [from] on, when it is wet enough to warn about.
WeatherDay? rainiestDay(List<WeatherDay> forecast, String from) {
  final wet = forecast.where((d) => d.date.compareTo(from) >= 0 && d.rainProbability >= rainAlertPercent).toList()
    ..sort((a, b) {
      final byRain = b.rainProbability.compareTo(a.rainProbability);
      return byRain != 0 ? byRain : a.date.compareTo(b.date);
    });
  return wet.firstOrNull;
}

/// Forecast note on the Home screen, about the next festival day.
WeatherDay? homeForecastNote(List<WeatherDay> forecast, String today) =>
    forecast.where((d) => d.date.compareTo(today) > 0).firstOrNull ??
    forecast.where((d) => d.date == today).firstOrNull;

/// "Sunday: 60% rain, take a jacket" or "Sunday: 21° and sunny"
String homeForecastText(WeatherDay day) {
  if (day.rainProbability >= rainAlertPercent) {
    return '${longDay(day.date)}: ${day.rainProbability}% rain, take a jacket';
  }
  return '${longDay(day.date)}: ${day.tempMax}° and ${_kindWords[weatherKind(day.code)]}';
}

/// Hint at the top of the pack list.
String packingHint(List<WeatherDay> forecast, String today) {
  final wet = rainiestDay(forecast, today);
  if (wet != null) return '${longDay(wet.date)} has ${wet.rainProbability}% rain. Pack a rain jacket.';
  return 'No rain in the forecast. Pack sunscreen.';
}

/// Applies the visitor's local checkbox choices on top of the list from the server.
List<PackItem> mergePacked(List<PackItem> items, Map<String, bool> overrides) => [
  for (final i in items) PackItem(id: i.id, label: i.label, hint: i.hint, packed: overrides[i.id] ?? i.packed),
];

/// Actual departure time including delay.
DateTime expectedTime(Departure d) => d.time.add(Duration(minutes: d.delayMin));

/// "On time" or "+3 min".
({String label, bool late}) departureStatus(Departure d) =>
    d.delayMin > 0 ? (label: '+${d.delayMin} min', late: true) : (label: 'On time', late: false);

/// "22:10 · Gate B" (scheduled time; the status pill shows any delay)
String departureSubtitle(Departure d) => '${formatTime(d.time)} · ${d.where}';

class LeavePlan {
  const LeavePlan({
    required this.first,
    required this.train,
    required this.leaveAt,
    required this.leaveInMin,
    required this.remindAt,
    required this.summary,
  });
  final Departure first;
  final Departure? train;
  final DateTime leaveAt;
  final int leaveInMin;
  final DateTime remindAt;

  /// "Shuttle 22:10, then NS Sprinter 22:41"
  final String summary;
}

/// Strips the destination from a departure title: "NS Sprinter Eindhoven" becomes "NS Sprinter".
String _serviceName(Departure d) {
  if (d.source == TransitSource.festival) return 'Shuttle';
  final words = d.title.split(' ');
  return words.length > 2 ? words.take(2).join(' ') : d.title;
}

/// When to leave to get home: walk to the next shuttle, then catch the first NS train that the
/// shuttle reaches in time. Falls back to the next departure of any kind without a shuttle.
LeavePlan? leavePlan(List<Departure> departures, DateTime now) {
  final upcoming = departures.where((d) => !expectedTime(d).isBefore(now)).toList()
    ..sort((a, b) => expectedTime(a).compareTo(expectedTime(b)));
  final first = upcoming.where((d) => d.source == TransitSource.festival).firstOrNull ?? upcoming.firstOrNull;
  if (first == null) return null;
  final firstAt = expectedTime(first);
  final train = first.source == TransitSource.festival
      ? upcoming
            .where(
              (d) =>
                  d.source == TransitSource.ns &&
                  !expectedTime(d).isBefore(firstAt.add(const Duration(minutes: shuttleRideMin))),
            )
            .firstOrNull
      : null;
  final leaveAt = firstAt.subtract(const Duration(minutes: walkToShuttleMin));
  final leaveInMin = minutesBetween(now, leaveAt).clamp(0, 1 << 30);
  final remindAt = leaveAt.subtract(const Duration(minutes: remindBeforeMin));
  final firstPart = '${_serviceName(first)} ${formatTime(expectedTime(first))}';
  final summary = train == null
      ? firstPart
      : '$firstPart, then ${_serviceName(train)} ${formatTime(expectedTime(train))}';
  return LeavePlan(
    first: first,
    train: train,
    leaveAt: leaveAt,
    leaveInMin: leaveInMin,
    remindAt: remindAt,
    summary: summary,
  );
}

/// "23 min", "1 h 5 min" or "Now"
String durationLabel(int min) {
  if (min <= 0) return 'Now';
  if (min < 60) return '$min min';
  final h = min ~/ 60;
  final m = min % 60;
  return m == 0 ? '$h h' : '$h h $m min';
}

/// The Home screen design shows the evening, when people head home (Sat 21:27 festival time).
/// The rest of the demo runs at Sat 17:20, so in demo mode this screen uses its own moment.
final demoHomeNow = DateTime.utc(2027, 7, 17, 19, 27);

const _realClock = bool.fromEnvironment('REAL_CLOCK');

DateTime homeNow(DateTime now) => _realClock ? now : demoHomeNow;
