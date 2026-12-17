import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/interfaces.dart';
import '../../domain/types.dart';
import '../../state/actions.dart';
import '../../state/queries.dart';
import '../../state/repos.dart';
import '../../ui/ui.dart';
import 'data/staff_repo.dart';
import 'queue/demo_seed.dart';
import 'staff_parts.dart';
import 'staff_state.dart';

enum _ReadState { waiting, read, error }

/// How long the saved state shows before the station overview opens.
const savedPause = Duration(milliseconds: 700);

class StaffScanScreen extends ConsumerStatefulWidget {
  const StaffScanScreen({super.key});

  @override
  ConsumerState<StaffScanScreen> createState() => _StaffScanScreenState();
}

class _StaffScanScreenState extends ConsumerState<StaffScanScreen> {
  var _state = _ReadState.waiting;
  String? _braceletId;
  var _session = 0;
  var _item = ItemType.trashBag;
  var _saving = false;
  var _saved = false;
  var _failed = false;
  Timer? _timer;
  late final NfcReader _reader = ref.read(nfcReaderProvider);

  @override
  void initState() {
    super.initState();
    _startRead();
  }

  @override
  void dispose() {
    _session++;
    _timer?.cancel();
    unawaited(_reader.cancel());
    super.dispose();
  }

  void _startRead() {
    final id = ++_session;
    setState(() {
      _state = _ReadState.waiting;
      _braceletId = null;
    });
    _reader.readBracelet().then(
      (b) {
        if (mounted && id == _session) {
          setState(() {
            _state = _ReadState.read;
            _braceletId = b;
          });
        }
      },
      onError: (Object _) {
        if (mounted && id == _session) setState(() => _state = _ReadState.error);
      },
    );
  }

  Future<void> _confirm() async {
    final braceletId = _braceletId;
    if (braceletId == null) return;
    setState(() {
      _saving = true;
      _failed = false;
    });
    try {
      await ref
          .read(staffQueueProvider)
          .enqueue(
            HandIn(
              id: newHandInId(),
              braceletId: braceletId,
              stationId: staffStationId,
              item: _item,
              at: ref.read(clockProvider)(),
            ),
          );
      if (!mounted) return;
      setState(() => _saved = true);
      _timer = Timer(savedPause, () {
        if (mounted) context.go('/staff/station');
      });
    } on Object {
      if (mounted) setState(() => _failed = true);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final station = ref.watch(stationProvider(staffStationId)).value;
    final braceletId = _braceletId;
    final info = braceletId == null ? null : ref.watch(braceletInfoProvider(braceletId));
    return StaffScreen(
      title: station?.name ?? 'Station',
      children: [
        _BraceletCard(state: _state, braceletId: braceletId, info: info, onRetry: _startRead),
        const SectionTitle('What was handed in?', top: 4),
        ItemChoice(value: _item, onChange: (i) => setState(() => _item = i)),
        AppButton(
          label: _saved ? 'Saved' : 'Confirm hand-in',
          icon: Ic.check,
          height: 68,
          fontSize: 21,
          variant: _saved ? ButtonVariant.accent : ButtonVariant.primary,
          enabled: braceletId != null && !_saving && !_saved,
          semanticLabel: 'Confirm hand-in. Saves the hand-in on this phone',
          onTap: _confirm,
        ),
        const SizedBox(height: 16),
        if (_failed)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Semantics(
              liveRegion: true,
              child: const Txt('Could not save on this phone. Try again.', variant: TextVariant.small),
            ),
          ),
        const Row(
          children: [
            AppIcon(Ic.refreshCw, size: 20),
            SizedBox(width: 8),
            Expanded(
              child: Txt(
                'Saved on this phone. Syncs when online. Ticket is added to the bracelet then.',
                variant: TextVariant.small,
                size: 14,
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _BraceletCard extends StatelessWidget {
  const _BraceletCard({required this.state, required this.braceletId, required this.info, required this.onRetry});

  final _ReadState state;
  final String? braceletId;
  final AsyncValue<BraceletInfo>? info;
  final VoidCallback onRetry;

  String _readSub() {
    final i = info;
    if (i == null || (i.isLoading && !i.hasValue)) return 'Looking up bracelet';
    final data = i.value;
    final handIns = data?.handIns ?? 0;
    final count = '$handIns hand-in${handIns == 1 ? '' : 's'} so far';
    return data?.team == null ? count : 'Team ${data!.team!.label} · $count';
  }

  @override
  Widget build(BuildContext context) {
    final read = state == _ReadState.read;
    final title = switch (state) {
      _ReadState.read => 'Bracelet $braceletId',
      _ReadState.error => 'Could not read',
      _ReadState.waiting => 'Tap a bracelet',
    };
    final sub = switch (state) {
      _ReadState.read => _readSub(),
      _ReadState.error => 'Ask the visitor to hold it still',
      _ReadState.waiting => 'Hold it against the back of this phone',
    };
    return AppCard(
      bg: read ? AppColors.mint : AppColors.white,
      gap: 14,
      semanticLabel: '$title. $sub',
      padding: const EdgeInsets.fromLTRB(14, 14, 14, 14),
      child: Row(
        children: [
          const IconBox(Glyphs.nfc, bg: AppColors.white, size: 56),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Txt(title, variant: TextVariant.h2, size: 23),
                Txt(sub, variant: TextVariant.bodyStrong, size: 15),
              ],
            ),
          ),
          const SizedBox(width: 8),
          if (state == _ReadState.error)
            SizedBox(
              width: 110,
              child: AppButton(label: 'Try again', variant: ButtonVariant.secondary, height: 44, onTap: onRetry),
            )
          else
            Pill(read ? 'Read' : 'Waiting', fontSize: 14),
        ],
      ),
    );
  }
}
