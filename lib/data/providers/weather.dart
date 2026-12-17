import 'dart:convert';

import 'package:http/http.dart' as http;

import '../../domain/types.dart';
import '../config.dart';
import '../interfaces.dart';
import '../json.dart';
import '../mock/seed.dart' as seed;

/// Builds the Open-Meteo daily forecast URL for the festival days.
Uri openMeteoUri(List<String> dates) => Uri.parse(AppConfig.openMeteoUrl).replace(queryParameters: {
      'latitude': '${AppConfig.latitude}',
      'longitude': '${AppConfig.longitude}',
      'daily': 'weather_code,temperature_2m_max,precipitation_probability_max',
      'timezone': AppConfig.timezone,
      'start_date': dates.first,
      'end_date': dates.last,
    });

/// Parses and validates an Open-Meteo daily response.
List<WeatherDay> parseOpenMeteo(Object? body) {
  final daily = asObject(asObject(body, 'body')['daily'], 'daily');
  final time = asList(daily['time'], 'daily.time');
  final codes = asNumList(daily['weather_code'], 'daily.weather_code');
  final temps = asNumList(daily['temperature_2m_max'], 'daily.temperature_2m_max');
  final rain = asNumList(daily['precipitation_probability_max'], 'daily.precipitation_probability_max');
  if (codes.length != time.length || temps.length != time.length || rain.length != time.length) {
    throw const FormatException('Open-Meteo arrays differ in length');
  }
  return [
    for (var i = 0; i < time.length; i++)
      WeatherDay(
        date: asString(time[i], 'daily.time[$i]'),
        code: codes[i].round(),
        tempMax: temps[i].round(),
        rainProbability: rain[i].round(),
      ),
  ];
}

bool withinForecastHorizon(List<String> dates, DateTime today) {
  final first = DateTime.parse('${dates.first}T00:00:00Z');
  final last = DateTime.parse('${dates.last}T00:00:00Z');
  return !first.isBefore(today.subtract(const Duration(days: 1))) &&
      !last.isAfter(today.add(const Duration(days: AppConfig.forecastHorizonDays)));
}

/// Live Open-Meteo forecast (no key, CC BY 4.0). Falls back to the fixed sample forecast when
/// the festival is outside the 16 day forecast window.
class OpenMeteoWeather implements WeatherProvider {
  OpenMeteoWeather({http.Client? client, DateTime Function()? today})
      : _client = client ?? http.Client(),
        _today = today ?? (() => DateTime.now().toUtc());

  final http.Client _client;
  final DateTime Function() _today;

  @override
  Future<List<WeatherDay>> forecast() async {
    final dates = festivalDates();
    if (!withinForecastHorizon(dates, _today())) return seed.weather;
    final res = await _client.get(openMeteoUri(dates), headers: {'Accept': 'application/json'});
    if (res.statusCode != 200) throw http.ClientException('Request failed with ${res.statusCode}');
    return parseOpenMeteo(jsonDecode(res.body));
  }
}

class MockWeather implements WeatherProvider {
  @override
  Future<List<WeatherDay>> forecast() async => seed.weather;
}
