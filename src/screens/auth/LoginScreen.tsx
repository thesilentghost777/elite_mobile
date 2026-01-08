import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Input, AlertModal } from '../../components';
import { useAuthStore } from '../../store/authStore';

interface LoginScreenProps {
  navigation: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const { login } = useAuthStore();

  const handleLogin = async () => {
    if (!telephone.trim() || !password.trim()) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Champs requis',
        message: 'Veuillez remplir tous les champs.',
      });
      return;
    }

    setLoading(true);
    try {
      await login(telephone, password);
    } catch (error: any) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Erreur de connexion',
        message: error.message || 'Identifiants incorrects.',
      });
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = () => {
    Linking.openURL('https://wa.me/237696087354?text=Bonjour, j\'ai oublié mon mot de passe Elite 2.0');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.logoCircle}>
            <Ionicons name="school" size={36} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Connexion</Text>
          <Text style={styles.subtitle}>Accédez à votre espace de formation</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        <View style={styles.formContent}>
          <Input
            label="Numéro de téléphone"
            placeholder="6XXXXXXXX"
            value={telephone}
            onChangeText={setTelephone}
            keyboardType="phone-pad"
            icon="call-outline"
          />

          <Input
            label="Mot de passe"
            placeholder="Entrez votre mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            icon="lock-closed-outline"
          />

          <TouchableOpacity onPress={openWhatsApp} style={styles.forgotPassword}>
            <Ionicons name="logo-whatsapp" size={18} color={COLORS.secondary} />
            <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <Button
            title="Se connecter"
            onPress={handleLogin}
            loading={loading}
            gradient
            style={styles.loginButton}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerText}>
              Pas encore inscrit ? <Text style={styles.registerTextBold}>Créer un compte</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Powered By */}
        <TouchableOpacity
          style={styles.poweredBy}
          onPress={() => Linking.openURL('https://techforgesolution237.site')}
        >
          <Text style={styles.poweredByText}>Powered by </Text>
          <Text style={styles.poweredByBrand}>TFS237</Text>
        </TouchableOpacity>
      </ScrollView>

      <AlertModal
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ ...alert, visible: false })}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 50,
    paddingBottom: SPACING.xxl,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: SPACING.lg,
    zIndex: 1,
    padding: SPACING.sm,
  },
  headerContent: {
    alignItems: 'center',
    paddingTop: SPACING.xl,
  },
  logoCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
  },
  form: {
    flex: 1,
  },
  formContent: {
    padding: SPACING.xl,
  },
  forgotPassword: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: SPACING.xl,
  },
  forgotPasswordText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.secondary,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  loginButton: {
    marginBottom: SPACING.xl,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.gray200,
  },
  dividerText: {
    paddingHorizontal: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.gray400,
  },
  registerLink: {
    alignItems: 'center',
  },
  registerText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray500,
  },
  registerTextBold: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  poweredBy: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  poweredByText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
  },
  poweredByBrand: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
