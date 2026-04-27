// services/firebase.ts
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

export const configureFirebase = () => {
  GoogleSignin.configure({
    // Votre Web Client ID depuis Firebase Console → Authentication → Sign-in method → Google
    webClientId: '255260256264-4ifmjc95sfe1lf8mhq1h89nb63gctr65.apps.googleusercontent.com',
    offlineAccess: true,
  });
};

export const signInWithGoogle = async (): Promise<string> => {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const userInfo = await GoogleSignin.signIn();
  const idToken = userInfo.data?.idToken;
  if (!idToken) throw new Error('Google ID token manquant');

  const googleCredential = auth.GoogleAuthProvider.credential(idToken);
  const userCredential   = await auth().signInWithCredential(googleCredential);
  return userCredential.user.getIdToken();
};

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
  const isSignedIn = !!GoogleSignin.getCurrentUser();
    if (isSignedIn) {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    }
    await auth().signOut();
  } catch {
    // Ignorer les erreurs de déconnexion
  }
};