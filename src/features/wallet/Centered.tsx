import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Centres a child vertically inside a row. Pills pin themselves to the top otherwise. */
export function Centered({ children }: { children: ReactNode }) {
  return <View style={{ alignSelf: 'center' }}>{children}</View>;
}
