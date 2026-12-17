import 'package:flutter/widgets.dart';

import '../../domain/types.dart';
import '../../theme/tokens.dart';
import '../../ui/avatar.dart';

const _friendColors = {'S': AvatarColors.s, 'N': AvatarColors.n, 'L': AvatarColors.l};

Color friendColor(Friend f) => _friendColors[f.initial] ?? AppColors.white;

AvatarPerson person(Friend f) => AvatarPerson(initial: f.initial, color: friendColor(f), name: f.name);

Color teamColor(TeamName t) => switch (t) {
      TeamName.blue => TeamColors.blue,
      TeamName.orange => TeamColors.orange,
      TeamName.pink => TeamColors.pink,
      TeamName.lime => TeamColors.lime,
      TeamName.violet => TeamColors.violet,
    };
