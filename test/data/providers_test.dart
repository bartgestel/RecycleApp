import 'dart:convert';

import 'package:festival_recycle/data/mock/seed.dart' as seed;
import 'package:festival_recycle/data/providers/transit.dart';
import 'package:festival_recycle/data/providers/weather.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

MockClient _json(Object body, {List<Uri>? calls}) => MockClient((req) async {
  calls?.add(req.url);
  return http.Response(jsonEncode(body), 200);
});

void main() {
  group('Open-Meteo weather', () {
    test('asks for the daily festival forecast', () {
      final url = openMeteoUri(['2027-07-16', '2027-07-18']).toString();
      expect(url, contains('api.open-meteo.com/v1/forecast'));
      expect(url, contains('weather_code%2Ctemperature_2m_max%2Cprecipitation_probability_max'));
      expect(url, contains('start_date=2027-07-16'));
      expect(url, contains('end_date=2027-07-18'));
    });

    test('falls back to the sample forecast outside the forecast window', () async {
      final calls = <Uri>[];
      final w = OpenMeteoWeather(
        client: _json({}, calls: calls),
        today: () => DateTime.utc(2026, 12, 17),
      );
      expect(await w.forecast(), seed.weather);
      expect(calls, isEmpty);
    });

    test('calls the live API inside the window and maps the daily forecast', () async {
      final calls = <Uri>[];
      final w = OpenMeteoWeather(
        client: _json({
          'daily': {
            'time': ['2027-07-16', '2027-07-17', '2027-07-18'],
            'weather_code': [2, 0, 61],
            'temperature_2m_max': [23.4, 20.6, 18.1],
            'precipitation_probability_max': [10, 0, 60],
          },
        }, calls: calls),
        today: () => DateTime.utc(2027, 7, 10, 8),
      );
      final days = await w.forecast();
      expect(calls, hasLength(1));
      expect(days[1].date, '2027-07-17');
      expect(days[1].code, 0);
      expect(days[1].tempMax, 21);
      expect(days[1].rainProbability, 0);
    });

    test('rejects a response that does not match the schema', () {
      expect(
        () => parseOpenMeteo({
          'daily': {'time': 'x'},
        }),
        throwsFormatException,
      );
    });
  });

  group('transit', () {
    test('validates backend trips', () {
      expect(
        () => parseTrips({
          'trips': [
            {'depart': 1},
          ],
        }),
        throwsFormatException,
      );
      final trips = parseTrips({
        'trips': [
          {
            'depart': '2027-07-17T10:00:00Z',
            'arrive': '2027-07-17T11:00:00Z',
            'durationMin': 60,
            'legs': 'Train, bus',
            'source': '9292',
            'changes': 1,
          },
        ],
      });
      expect(trips.single.durationMin, 60);
    });

    test('backend transit calls the festival backend', () async {
      final calls = <Uri>[];
      final t = BackendTransit('https://api.example', client: _json({'departures': []}, calls: calls));
      expect(await t.departuresHome(), isEmpty);
      expect(calls.single.toString(), 'https://api.example/transit/departures');
    });
  });
}
