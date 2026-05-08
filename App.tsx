import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { StatusBar, ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthNavigator, MainNavigator, CorrespondenceNavigator } from './src/navigation';
import { useAuthStore } from './src/store/authStore';
import { COLORS } from './src/constants/theme';
import { configureFirebase } from './src/services/firebase'; // ← adapte le chemin si besoin
import { useOTAUpdate } from "./src/hooks/useOTAUpdate";


type AppScreen = 'loading' | 'auth' | 'correspondence' | 'results' | 'main';

const LoadingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.primary }}>
    <ActivityIndicator size="large" color={COLORS.white} />
  </View>
);

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const checkAuth = useAuthStore((state) => state.checkAuth);

  const correspondenceCompleted = useAuthStore((state) => state.user?.correspondence_completed ?? false);
  const profileChosen = useAuthStore((state) => state.user?.profile_chosen ?? false);

  const [appReady, setAppReady] = useState(false);

  useOTAUpdate(); // Hook pour les mises à jour OTA
  // ✅ All hooks must come BEFORE any early returns
  useEffect(() => {
    configureFirebase();
  }, []);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      setAppReady(true);
    };
    init();
  }, []);

  const getScreen = (): AppScreen => {
    if (!appReady || isLoading) return 'loading';
    if (!isAuthenticated) return 'auth';
    if (!correspondenceCompleted) return 'correspondence';
    if (!profileChosen) return 'results';
    return 'main';
  };

  const screen = getScreen();

  // ✅ Early return comes AFTER all hooks
  if (screen === 'loading') return <LoadingScreen />;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <NavigationContainer>
        {screen === 'auth' && <AuthNavigator />}
        {screen === 'correspondence' && (
          <CorrespondenceNavigator initialScreen="Correspondence" />
        )}
        {screen === 'results' && (
          <CorrespondenceNavigator initialScreen="CorrespondenceResults" />
        )}
        {screen === 'main' && <MainNavigator />}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}