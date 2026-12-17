// Runtime configuration. Values come from --dart-define with safe defaults.

abstract final class AppConfig {
  /// Festival backend. When empty, providers use mock data. Keys for NS and 9292 live there.
  static const apiUrl = String.fromEnvironment('API_URL');

  /// First festival day (Friday), local date.
  static const festivalStart = String.fromEnvironment('FESTIVAL_START', defaultValue: '2027-07-16');
  static const festivalDays = 3;
  static const latitude = 51.44;
  static const longitude = 5.48;
  static const timezone = 'Europe/Amsterdam';
  static const openMeteoUrl = 'https://api.open-meteo.com/v1/forecast';

  /// Open-Meteo forecasts reach 16 days ahead.
  static const forecastHorizonDays = 16;

  /// Set in a development build to read real bracelets with nfc_manager.
  static const realNfc = bool.fromEnvironment('REAL_NFC');
}

List<String> festivalDates({String start = AppConfig.festivalStart, int days = AppConfig.festivalDays}) {
  final base = DateTime.parse('${start}T00:00:00Z');
  return [
    for (var i = 0; i < days; i++) base.add(Duration(days: i)).toIso8601String().substring(0, 10),
  ];
}
