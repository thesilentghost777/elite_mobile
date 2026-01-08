import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { StatusBar, ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthNavigator, MainNavigator, CorrespondenceNavigator } from './src/navigation';
import { useAuthStore } from './src/store/authStore';
import { COLORS } from './src/constants/theme';

export default function App() {
  const { user, isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      setAppReady(true);
    };
    init();
  }, []);

  if (!appReady || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.primary }}>
        <ActivityIndicator size="large" color={COLORS.white} />
      </View>
    );
  }

  const getNavigator = () => {
    // Si non authentifié, afficher l'écran d'authentification
    if (!isAuthenticated) return <AuthNavigator />;
    
    // Si authentifié mais pas d'utilisateur chargé, afficher le loader
    if (!user) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.primary }}>
          <ActivityIndicator size="large" color={COLORS.white} />
        </View>
      );
    }
    
    // Logique de navigation basée sur l'état de l'utilisateur
    
    // Cas 1: L'utilisateur n'a pas encore complété le questionnaire de correspondance
    if (!user.correspondence_completed) {
      return <CorrespondenceNavigator initialScreen="Correspondence" />;
    }
    
    // Cas 2: L'utilisateur a complété le questionnaire mais n'a pas encore choisi son parcours
    if (!user.profile_chosen) {
      return <CorrespondenceNavigator initialScreen="CorrespondenceResults" />;
    }
    
    // Cas 3: Tout est complété, afficher l'application principale (Dashboard)
    return <MainNavigator />;
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <NavigationContainer>
        {getNavigator()}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}