import type { TeamName } from '@/domain/types';
import { teams } from '@/theme';

const byName: Record<TeamName, string> = {
  Blue: teams.blue,
  Orange: teams.orange,
  Pink: teams.pink,
  Lime: teams.lime,
  Violet: teams.violet,
};

export function teamColor(name: TeamName): string {
  return byName[name];
}
