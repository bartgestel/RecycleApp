import 'dart:convert';

import 'package:http/http.dart' as http;

import '../../domain/types.dart';
import '../interfaces.dart';
import '../json.dart';
import '../mock/seed.dart' as seed;

TransitSource _source(Object? v, String path) {
  final s = asString(v, path);
  return switch (s) {
    'ns' => TransitSource.ns,
    '9292' => TransitSource.ninetwoninetwo,
    'festival' => TransitSource.festival,
    _ => throw FormatException('Unknown source "$s" at $path'),
  };
}

List<Trip> parseTrips(Object? body) {
  final list = asList(asObject(body, 'body')['trips'], 'trips');
  return [
    for (var i = 0; i < list.length; i++)
      () {
        final o = asObject(list[i], 'trips[$i]');
        return Trip(
          depart: asDate(o['depart'], 'trips[$i].depart'),
          arrive: asDate(o['arrive'], 'trips[$i].arrive'),
          durationMin: asInt(o['durationMin'], 'trips[$i].durationMin'),
          legs: asString(o['legs'], 'trips[$i].legs'),
          source: _source(o['source'], 'trips[$i].source'),
          changes: asInt(o['changes'] ?? 0, 'trips[$i].changes'),
          fastest: o['fastest'] == true,
        );
      }(),
  ];
}

List<Departure> parseDepartures(Object? body) {
  final list = asList(asObject(body, 'body')['departures'], 'departures');
  return [
    for (var i = 0; i < list.length; i++)
      () {
        final o = asObject(list[i], 'departures[$i]');
        return Departure(
          id: asString(o['id'], 'departures[$i].id'),
          title: asString(o['title'], 'departures[$i].title'),
          time: asDate(o['time'], 'departures[$i].time'),
          where: asString(o['where'], 'departures[$i].where'),
          delayMin: asInt(o['delayMin'] ?? 0, 'departures[$i].delayMin'),
          source: _source(o['source'], 'departures[$i].source'),
        );
      }(),
  ];
}

/// NS and 9292 go through the festival backend so API keys never ship in the app.
class BackendTransit implements TransitProvider {
  BackendTransit(this.apiUrl, {http.Client? client}) : _client = client ?? http.Client();

  final String apiUrl;
  final http.Client _client;

  Future<Object?> _get(Uri uri) async {
    final res = await _client.get(uri, headers: {'Accept': 'application/json'});
    if (res.statusCode != 200) throw http.ClientException('Request failed with ${res.statusCode}');
    return jsonDecode(res.body);
  }

  @override
  Future<List<Trip>> tripsToFestival(String from) async =>
      parseTrips(await _get(Uri.parse('$apiUrl/transit/trips').replace(queryParameters: {'from': from})));

  @override
  Future<List<Departure>> departuresHome() async =>
      parseDepartures(await _get(Uri.parse('$apiUrl/transit/departures')));
}

class MockTransit implements TransitProvider {
  @override
  Future<List<Trip>> tripsToFestival(String from) async => seed.trips;
  @override
  Future<List<Departure>> departuresHome() async => seed.departures;
}
