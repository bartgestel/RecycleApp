import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../data/mock/seed.dart' as seed;

/// Local, persisted visitor choices. Server data lives in the query providers.
class VisitorState {
  const VisitorState({
    this.savedActs = seed.defaultSavedActs,
    this.remindActs = const {},
    this.packed = const {},
    this.plannedActivities = const {},
    this.homeReminder = false,
  });

  final Set<String> savedActs;
  final Set<String> remindActs;

  /// Pack list overrides by item id. Missing ids use the seed value.
  final Map<String, bool> packed;
  final Set<String> plannedActivities;
  final bool homeReminder;

  VisitorState copyWith({
    Set<String>? savedActs,
    Set<String>? remindActs,
    Map<String, bool>? packed,
    Set<String>? plannedActivities,
    bool? homeReminder,
  }) =>
      VisitorState(
        savedActs: savedActs ?? this.savedActs,
        remindActs: remindActs ?? this.remindActs,
        packed: packed ?? this.packed,
        plannedActivities: plannedActivities ?? this.plannedActivities,
        homeReminder: homeReminder ?? this.homeReminder,
      );

  Map<String, Object> toJson() => {
        'savedActs': savedActs.toList(),
        'remindActs': remindActs.toList(),
        'packed': packed,
        'plannedActivities': plannedActivities.toList(),
        'homeReminder': homeReminder,
      };

  static VisitorState fromJson(Map<String, Object?> j) {
    Set<String> set(String k, Set<String> fallback) => j[k] is List ? (j[k]! as List).whereType<String>().toSet() : fallback;
    final packed = j['packed'] is Map ? (j['packed']! as Map).map((k, v) => MapEntry('$k', v == true)) : <String, bool>{};
    return VisitorState(
      savedActs: set('savedActs', seed.defaultSavedActs),
      remindActs: set('remindActs', const {}),
      packed: packed,
      plannedActivities: set('plannedActivities', const {}),
      homeReminder: j['homeReminder'] == true,
    );
  }
}

Set<String> _toggle(Set<String> s, String id) => s.contains(id) ? ({...s}..remove(id)) : {...s, id};

const _prefsKey = 'visitor';

/// Shared preferences, loaded once in main() and overridden there.
final prefsProvider = Provider<SharedPreferences?>((ref) => null);

class VisitorNotifier extends Notifier<VisitorState> {
  @override
  VisitorState build() {
    final raw = ref.watch(prefsProvider)?.getString(_prefsKey);
    if (raw == null) return const VisitorState();
    try {
      return VisitorState.fromJson((jsonDecode(raw) as Map).cast<String, Object?>());
    } on Object {
      return const VisitorState();
    }
  }

  void _set(VisitorState next) {
    state = next;
    ref.read(prefsProvider)?.setString(_prefsKey, jsonEncode(next.toJson()));
  }

  void toggleSaved(String actId) => _set(state.copyWith(savedActs: _toggle(state.savedActs, actId)));
  void toggleRemind(String actId) => _set(state.copyWith(remindActs: _toggle(state.remindActs, actId)));
  void togglePlanned(String id) => _set(state.copyWith(plannedActivities: _toggle(state.plannedActivities, id)));
  void setPacked(String itemId, bool packed) => _set(state.copyWith(packed: {...state.packed, itemId: packed}));
  void setHomeReminder(bool on) => _set(state.copyWith(homeReminder: on));
}

final visitorProvider = NotifierProvider<VisitorNotifier, VisitorState>(VisitorNotifier.new);

/// A tiny settable value, for UI state shared between screens.
class SettableNotifier<T> extends Notifier<T> {
  SettableNotifier(this._initial);
  final T _initial;

  @override
  T build() => _initial;

  void set(T value) => state = value;
}

/// Station the map highlights a route to (set by "Show route").
final routeToProvider = NotifierProvider<SettableNotifier<String?>, String?>(() => SettableNotifier<String?>(null));

