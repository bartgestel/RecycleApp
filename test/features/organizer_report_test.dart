import 'package:festival_recycle/domain/types.dart';
import 'package:festival_recycle/features/organizer/organizer_data.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('totals and goal progress match the design', () {
    expect(totalBags(seedOverview), 2340);
    expect((festivalProgress(seedOverview) * 100).round(), 78);
  });

  test('builds a CSV report and quotes cells when needed', () {
    final csv = buildReportCsv(seedOverview, const [Team(id: 'orange', name: TeamName.orange, bags: 124, goal: 200)]);
    final lines = csv.split('\n');
    expect(lines.first, 'Festival recycle report,Sat 12:02');
    expect(lines, contains('Total,2340'));
    expect(lines, contains('Team Orange,124,200,62%'));
    expect(lines, contains('Food court,612'));
    final odd = FestivalOverview(
      totals: const {},
      updatedAt: DateTime.utc(2027, 7, 17, 10, 2),
      busiest: const [StationTotal(stationId: 'x', name: 'Gate "A", north', count: 1)],
    );
    expect(buildReportCsv(odd, const []), contains('"Gate ""A"", north",1'));
  });
}
