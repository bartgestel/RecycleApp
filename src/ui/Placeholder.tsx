import { Header } from './Header';
import { Screen } from './Screen';
import { Text } from './Text';

/** Temporary screen body used while a screen is being built. */
export function Placeholder({ title }: { title: string }) {
  return (
    <Screen header={<Header title={title} back />}>
      <Text>This screen is being built.</Text>
    </Screen>
  );
}
