import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'txt.dart';

class Avatar extends StatelessWidget {
  const Avatar({super.key, required this.initial, required this.bg, this.size = 44, this.whiteRing = false});

  final String initial;
  final Color bg;
  final double size;
  final bool whiteRing;

  @override
  Widget build(BuildContext context) {
    final small = size < 32;
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        shape: BoxShape.circle,
        border: Border.all(color: whiteRing ? AppColors.white : AppColors.ink, width: small ? 2 : Borders.width),
      ),
      child: Txt(initial, variant: TextVariant.bodyStrong, size: small ? 12 : 16, height: 1),
    );
  }
}

class AvatarPerson {
  const AvatarPerson({required this.initial, required this.color, required this.name});
  final String initial;
  final Color color;
  final String name;
}

/// Overlapping avatars, used for "friends here" and "friends going".
class AvatarRow extends StatelessWidget {
  const AvatarRow({super.key, required this.people, this.size = 28});

  final List<AvatarPerson> people;
  final double size;

  @override
  Widget build(BuildContext context) {
    final step = size * 0.75;
    return Semantics(
      label: people.map((p) => p.name).join(', '),
      excludeSemantics: true,
      child: SizedBox(
        width: people.isEmpty ? 0 : size + step * (people.length - 1),
        height: size,
        child: Stack(
          children: [
            for (var i = 0; i < people.length; i++)
              Positioned(
                left: step * i,
                child: Avatar(initial: people[i].initial, bg: people[i].color, size: size),
              ),
          ],
        ),
      ),
    );
  }
}
