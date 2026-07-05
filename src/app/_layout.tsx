import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { HeroUINativeProvider } from "heroui-native";
import { useEffect, type JSX } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { initNotifications } from "@/lib/notifications";
import "../global.css";

// App is dark-only (see global.css). Matches --background so navigation
// transitions never flash a light frame.
const BACKGROUND = "#0a0a0a";

export default function RootLayout(): JSX.Element {
  // On app open: set up the Android channel and reconcile reminders (daily rollover catch-up).
  useEffect(() => {
    void initNotifications();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: BACKGROUND } }}
        />
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
