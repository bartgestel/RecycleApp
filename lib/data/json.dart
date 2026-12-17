// Small runtime validation helpers for API responses. Every reader throws a FormatException
// with the path of the bad field, so a broken response never reaches the UI.

Map<String, Object?> asObject(Object? v, String path) {
  if (v is Map<String, Object?>) return v;
  if (v is Map) return v.cast<String, Object?>();
  throw FormatException('Expected an object at $path');
}

List<Object?> asList(Object? v, String path) {
  if (v is List) return v.cast<Object?>();
  throw FormatException('Expected a list at $path');
}

String asString(Object? v, String path) {
  if (v is String) return v;
  throw FormatException('Expected a string at $path');
}

num asNum(Object? v, String path) {
  if (v is num) return v;
  throw FormatException('Expected a number at $path');
}

int asInt(Object? v, String path) => asNum(v, path).round();

DateTime asDate(Object? v, String path) {
  final s = asString(v, path);
  final d = DateTime.tryParse(s);
  if (d == null) throw FormatException('Expected a date at $path');
  return d.toUtc();
}

T asEnum<T extends Enum>(Object? v, List<T> values, String path) {
  final s = asString(v, path);
  for (final e in values) {
    if (e.name == s) return e;
  }
  throw FormatException('Unknown value "$s" at $path');
}

List<num> asNumList(Object? v, String path) {
  final list = asList(v, path);
  return [for (var i = 0; i < list.length; i++) asNum(list[i], '$path[$i]')];
}
