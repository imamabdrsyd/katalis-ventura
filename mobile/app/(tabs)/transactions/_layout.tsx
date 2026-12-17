import { Stack } from 'expo-router';

// Links with `withAnchor` put the list underneath. Without it, opening the form from the Dashboard
// leaves this tab stuck on the form: after saving it still shows the saved transaction.
export const unstable_settings = { anchor: 'index' };

export default function TransactionsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="add" />
    </Stack>
  );
}
