import '../../../domain/types.dart';
import 'queue_storage.dart';

/// The station this staff phone is set up for. Set on site when the phone is handed out.
const staffStationId = 's2';

// The 14 waiting hand-ins from the Staff station design. Times are UTC, festival time is UTC+2.
const _rows = [
  (14, 53, 'A1D4', ItemType.trashBag),
  (14, 55, '7C21', ItemType.canBag),
  (14, 58, 'E90B', ItemType.trashBag),
  (15, 1, '2B6F', ItemType.trashBag),
  (15, 3, 'D417', ItemType.ashtray),
  (15, 6, '58AE', ItemType.trashBag),
  (15, 8, 'C3F9', ItemType.canBag),
  (15, 10, '1E7D', ItemType.trashBag),
  (15, 12, '9A02', ItemType.trashBag),
  (15, 15, '64BC', ItemType.canBag),
  (15, 17, 'F0E3', ItemType.trashBag),
  (15, 19, '33B7', ItemType.ashtray),
  (15, 22, '91C0', ItemType.canBag),
  (15, 24, '4F2A', ItemType.trashBag),
];

final demoQueue = [
  for (var i = 0; i < _rows.length; i++)
    HandIn(
      id: 'demo-${i + 1}',
      braceletId: _rows[i].$3,
      stationId: staffStationId,
      item: _rows[i].$4,
      at: DateTime.utc(2027, 7, 17, _rows[i].$1, _rows[i].$2),
    ),
];

/// "No signal since 16:52"
final demoOfflineSince = DateTime.utc(2027, 7, 17, 14, 52);

final demoQueueData = QueueData(items: demoQueue, offlineSince: demoOfflineSince);
