// Thème Elite 2.0 - Bleu, Blanc, Vert
export const COLORS = {
  // Bleus (couleur principale)
  primary: '#142e75',
  primaryLight: '#1A3A8F',
  primaryDark: '#1A3A8F',
  primaryFaded: '#60A5FA',
  
  // Verts (accent)
  secondary: '#1A3A8F',
  secondaryLight: '#10B981',
  secondaryDark: '#047857',
  secondaryFaded: '#34D399',
  
  // Blancs et Neutres
  white: '#FFFFFF',
  black: '#0F172A',
  gray50: '#F8FAFC',
  gray100: '#F1F5F9',
  gray200: '#E2E8F0',
  gray300: '#CBD5E1',
  gray400: '#94A3B8',
  gray500: '#64748B',
  gray600: '#475569',
  gray700: '#334155',
  
  // États
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#0EA5E9',
  
  // Backgrounds
  background: '#F0F4F8',
  card: '#FFFFFF',
  overlay: 'rgba(30, 58, 138, 0.9)',
  
  // Gradients colors
  gradientStart: '#1E3A8A',
  gradientMiddle: '#3B82F6',
  gradientEnd: '#059669',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
    title: 40,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
};
