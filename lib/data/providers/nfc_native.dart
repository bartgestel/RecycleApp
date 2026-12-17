import 'dart:async';
import 'dart:typed_data';

import 'package:nfc_manager/nfc_manager.dart';
import 'package:nfc_manager/nfc_manager_android.dart';
import 'package:nfc_manager/nfc_manager_ios.dart';

import '../interfaces.dart';

/// Reads the bracelet UID with nfc_manager. Needs a device build with NFC permissions.
class NativeNfcReader implements NfcReader {
  @override
  Future<bool> isSupported() async {
    try {
      return await NfcManager.instance.checkAvailability() == NfcAvailability.enabled;
    } on Object {
      return false;
    }
  }

  @override
  Future<String> readBracelet() {
    final c = Completer<String>();
    NfcManager.instance.startSession(
      pollingOptions: {NfcPollingOption.iso14443, NfcPollingOption.iso15693},
      onDiscovered: (tag) async {
        final id = _identifier(tag);
        await NfcManager.instance.stopSession();
        if (c.isCompleted) return;
        if (id == null) {
          c.completeError(StateError('Could not read this bracelet'));
        } else {
          c.complete(braceletIdFromBytes(id));
        }
      },
    );
    return c.future;
  }

  @override
  Future<void> cancel() => NfcManager.instance.stopSession();

  Uint8List? _identifier(NfcTag tag) =>
      NfcTagAndroid.from(tag)?.id ??
      MiFareIos.from(tag)?.identifier ??
      Iso15693Ios.from(tag)?.identifier ??
      Iso7816Ios.from(tag)?.identifier;
}

/// Formats the tag UID as upper case hex, for example "04A1B2C3".
String braceletIdFromBytes(List<int> bytes) =>
    bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join().toUpperCase();
