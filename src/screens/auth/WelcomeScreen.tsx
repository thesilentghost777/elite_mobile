import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button } from '../../components';

const { width } = Dimensions.get('window');

interface WelcomeScreenProps {
  navigation: any;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const slides = [
    {
      icon: 'school-outline',
      title: 'Formations Professionnelles',
      description: 'Accédez à des formations de qualité reconnues par le MINEFOP',
    },
    {
      icon: 'trophy-outline',
      title: 'Diplômes Certifiés',
      description: 'Obtenez des diplômes professionnels reconnus nationalement',
    },
    {
      icon: 'people-outline',
      title: 'Parrainage Avantageux',
      description: 'Gagnez des points en parrainant vos amis et famille',
    },
    {
      icon: 'briefcase-outline',
      title: 'Opportunités d\'Emploi',
      description: 'Découvrez les offres d\'emploi et concours disponibles',
    },
  ];

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = width;
    const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentSlide(index);
  };

  return (
    <LinearGradient
      colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="school" size={50} color={COLORS.primary} />
          </View>
          <Text style={styles.logoText}>Elite 2.0</Text>
          <Text style={styles.tagline}>Formation d'Excellence</Text>
        </View>

        {/* Slides Container */}
        <View style={styles.slidesWrapper}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            decelerationRate="fast"
            snapToInterval={width}
            snapToAlignment="center"
          >
            {slides.map((slide, index) => (
              <View key={index} style={styles.slide}>
                <View style={styles.slideIcon}>
                  <Ionicons name={slide.icon as any} size={60} color={COLORS.white} />
                </View>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideDescription}>{slide.description}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentSlide === index && styles.dotActive]}
            />
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Commencer"
            onPress={() => navigation.navigate('Register')}
            style={styles.primaryButton}
            textStyle={{ color: COLORS.primary }}
          />
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <Text style={styles.loginText}>
              Déjà inscrit ? <Text style={styles.loginTextBold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Powered By */}
        <TouchableOpacity
          style={styles.poweredBy}
          onPress={() => Linking.openURL('https://techforgesolution237.site')}
          activeOpacity={0.7}
        >
          <Text style={styles.poweredByText}>Powered by </Text>
          <Text style={styles.poweredByBrand}>TFS237</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    fontSize: FONTS.sizes.title,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  tagline: {
    fontSize: FONTS.sizes.lg,
    color: 'rgba(255,255,255,0.9)',
    marginTop: SPACING.xs,
  },
  slidesWrapper: {
    height: 300,
    marginVertical: SPACING.lg,
  },
  slide: {
    width: width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
  },
  slideIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  slideTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  slideDescription: {
    fontSize: FONTS.sizes.lg,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.md,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: SPACING.xl,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginHorizontal: 6,
  },
  dotActive: {
    backgroundColor: COLORS.white,
    width: 30,
  },
  actions: {
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.md,
  },
  primaryButton: {
    backgroundColor: COLORS.white,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  loginText: {
    fontSize: FONTS.sizes.lg,
    color: 'rgba(255,255,255,0.9)',
  },
  loginTextBold: {
    fontWeight: 'bold',
    color: COLORS.white,
  },
  poweredBy: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  poweredByText: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  poweredByBrand: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});