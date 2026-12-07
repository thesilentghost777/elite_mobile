// services/firebase.ts
import auth from '@react-native-firebase/auth';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

export const signInWithApple = async (): Promise<string> => {
  if (Platform.OS !== 'ios') {
    throw new Error('Apple Sign-In est uniquement disponible sur iOS');
  }

  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });

  const { identityToken } = credential;
  if (!identityToken) throw new Error('Apple identity token manquant');

  const appleCredential = auth.AppleAuthProvider.credential(identityToken);
  const userCredential  = await auth().signInWithCredential(appleCredential);
  return userCredential.user.getIdToken();
};

export const signOutFirebase = async (): Promise<void> => {
  try {
    await auth().signOut();
  } catch {
    // Ignorer les erreurs de déconnexion
  }
};