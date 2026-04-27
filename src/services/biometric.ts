// services/biometric.ts
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIO_IDENTIFIER_KEY = 'elite_bio_identifier';
const BIO_PASSWORD_KEY   = 'elite_bio_password';
const BIO_ENABLED_KEY    = 'elite_bio_enabled';

export const isBiometricAvailable = async (): Promise<boolean> => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled  = await LocalAuthentication.isEnrolledAsync();
  console.log('[BIO] isBiometricAvailable → hasHardware:', hasHardware, '| isEnrolled:', isEnrolled);
  return hasHardware && isEnrolled;
};

export const isBiometricEnabled = async (): Promise<boolean> => {
  const enabled = await SecureStore.getItemAsync(BIO_ENABLED_KEY);
  console.log('[BIO] isBiometricEnabled → raw value:', enabled);
  return enabled === 'true';
};

export const authenticateBiometric = async (): Promise<boolean> => {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage:         'Connexion par empreinte digitale',
    cancelLabel:           'Annuler',
    fallbackLabel:         'Utiliser le mot de passe',
    disableDeviceFallback: false,
  });
  console.log('[BIO] authenticateBiometric → result:', result);
  return result.success;
};

export const saveBiometricCredentials = async (
  identifier: string,
  password: string
): Promise<void> => {
  console.log('[BIO] saveBiometricCredentials → saving for identifier:', identifier);
  try {
    await SecureStore.setItemAsync(BIO_IDENTIFIER_KEY, identifier);
    console.log('[BIO] saveBiometricCredentials → identifier saved ✓');
    await SecureStore.setItemAsync(BIO_PASSWORD_KEY, password);
    console.log('[BIO] saveBiometricCredentials → password saved ✓');
    await SecureStore.setItemAsync(BIO_ENABLED_KEY, 'true');
    console.log('[BIO] saveBiometricCredentials → enabled flag saved ✓');
  } catch (e) {
    console.error('[BIO] saveBiometricCredentials → ERROR:', e);
  }
};

export const getBiometricCredentials = async (): Promise<{
  identifier: string;
  password: string;
} | null> => {
  const identifier = await SecureStore.getItemAsync(BIO_IDENTIFIER_KEY);
  const password   = await SecureStore.getItemAsync(BIO_PASSWORD_KEY);
  console.log('[BIO] getBiometricCredentials → identifier:', identifier ? '✓ found' : '✗ null', '| password:', password ? '✓ found' : '✗ null');
  if (!identifier || !password) return null;
  return { identifier, password };
};

export const clearBiometricCredentials = async (): Promise<void> => {
  console.log('[BIO] clearBiometricCredentials → deleting all bio keys');
  await SecureStore.deleteItemAsync(BIO_IDENTIFIER_KEY);
  await SecureStore.deleteItemAsync(BIO_PASSWORD_KEY);
  await SecureStore.deleteItemAsync(BIO_ENABLED_KEY);
};