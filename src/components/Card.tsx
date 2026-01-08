import React from 'react';
import { StyleProp, View, Text, StyleSheet, ViewStyle, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, RADIUS, SPACING, SHADOWS } from '../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>
  gradient?: boolean;
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, style, gradient = false, onPress }) => {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );

  if (gradient) {
    return (
      <TouchableOpacity onPress={onPress} disabled={!onPress}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradientCard, style]}
        >
          {children}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

interface BalanceCardProps {
  balance: number;
  equivalentFcfa?: number;
  onDeposit?: () => void;
  onTransfer?: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  equivalentFcfa,
  onDeposit,
  onTransfer,
}) => {
 
  // Valeur par défaut pour éviter l'erreur
  const safeBalance = balance ?? 0;
  const safeEquivalentFcfa = equivalentFcfa ?? 0;

  return (
    <LinearGradient
      colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.balanceCard}
    >
      <View style={styles.balanceHeader}>
        <Text style={styles.balanceLabel}>Mon Solde</Text>
        <Ionicons name="wallet-outline" size={28} color={COLORS.white} />
      </View>
      <Text style={styles.balanceAmount}>{safeBalance.toFixed(2)} pts</Text>
      {equivalentFcfa !== undefined && (
        <Text style={styles.balanceEquivalent}>
          ≈ {safeEquivalentFcfa.toLocaleString()} FCFA
        </Text>
      )}
      <View style={styles.balanceActions}>
        <TouchableOpacity style={styles.balanceAction} onPress={onDeposit}>
          <Ionicons name="add-circle" size={24} color={COLORS.white} />
          <Text style={styles.balanceActionText}>Recharger</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.balanceAction} onPress={onTransfer}>
          <Ionicons name="swap-horizontal" size={24} color={COLORS.white} />
          <Text style={styles.balanceActionText}>Transférer</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color?: string;
  onPress?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = COLORS.primary,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.statCard}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.statIcon, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );
};

interface PackCardProps {
  pack: {
    id: number;
    nom: string;
    slug?: string;
    description?: string;
    image_url?: string;
    category?: string | { id: number; nom: string };
    prix_points: number;
    niveau_requis?: string;
    durees_disponibles?: string[];
    debouches?: string[];
    diplomes_possibles?: string[];
    is_owned?: boolean; // AJOUT: Indique si le pack est déjà possédé
  };
  onPress?: () => void;
  isPurchased?: boolean;
  progression?: number;
  recommended?: boolean;
}

export const PackCard: React.FC<PackCardProps> = ({
  pack,
  onPress,
  isPurchased = false,
  progression,
  recommended = false,
}) => {
  // Convertir progression en nombre de manière sécurisée
  const safeProgression = progression != null ? Number(progression) || 0 : 0;

  // MODIFICATION: Utiliser is_owned si isPurchased n'est pas explicitement fourni
  const isOwned = isPurchased || pack.is_owned || false;

  const getCategoryName = () => {
    if (!pack.category) return null;
    
    if (typeof pack.category === 'object' && pack.category !== null && 'nom' in pack.category) {
      return pack.category.nom;
    }
    
    if (typeof pack.category === 'string') {
      return pack.category;
    }
    
    return null;
  };

  const categoryName = getCategoryName();

  return (
    <TouchableOpacity 
      style={[
        styles.packCard, 
        recommended && styles.packCardRecommended,
        isOwned && styles.packCardOwned // AJOUT: Style spécifique pour les packs possédés
      ]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Badge recommandé - Position absolue en haut à droite */}
      {recommended && !isOwned && (
        <View style={styles.recommendedBadge}>
          <Ionicons name="star" size={14} color={COLORS.white} />
          <Text style={styles.recommendedText}>Recommandé</Text>
        </View>
      )}

      {/* AJOUT: Badge "Déjà possédé" */}
      {isOwned && (
        <View style={styles.ownedBadge}>
          <Ionicons name="checkmark-circle" size={14} color={COLORS.white} />
          <Text style={styles.ownedText}>Déjà possédé</Text>
        </View>
      )}

      {/* Image ou placeholder */}
      {pack.image_url ? (
        <Image
          source={{ uri: pack.image_url }}
          style={[styles.packImage, isOwned && styles.packImageOwned]}
          resizeMode="cover"
        />
      ) : (
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          style={[styles.packImagePlaceholder, isOwned && styles.packImageOwned]}
        >
          <Ionicons name="book" size={32} color={COLORS.white} />
        </LinearGradient>
      )}

      {/* Content */}
      <View style={styles.packContent}>
        {/* Header avec badges */}
        <View style={styles.packHeader}>
          {pack.niveau_requis && (
            <View style={styles.packBadge}>
              <Ionicons name="school" size={12} color={COLORS.white} />
              <Text style={styles.packBadgeText}>{pack.niveau_requis}</Text>
            </View>
          )}
          {isOwned && (
            <View style={[styles.packBadge, styles.packBadgePurchased]}>
              <Ionicons name="checkmark-circle" size={12} color={COLORS.white} />
              <Text style={styles.packBadgeText}>Acheté</Text>
            </View>
          )}
        </View>

        {/* Titre et catégorie */}
        <Text style={styles.packName} numberOfLines={2}>{pack.nom}</Text>
        {categoryName && (
          <Text style={styles.packCategory}>{categoryName}</Text>
        )}

        {/* Description */}
        {pack.description && (
          <Text style={styles.packDescription} numberOfLines={2}>
            {pack.description}
          </Text>
        )}

        {/* Info Pills */}
        {pack.diplomes_possibles && pack.diplomes_possibles.length > 0 && (
          <View style={styles.pillsContainer}>
            <View style={styles.infoPill}>
              <Ionicons name="ribbon" size={14} color={COLORS.secondary} />
              <Text style={styles.infoPillText}>
                {pack.diplomes_possibles.length} diplôme(s)
              </Text>
            </View>
          </View>
        )}

        {/* Progress bar si acheté */}
        {isOwned && progression !== undefined && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${safeProgression}%` }]} />
            </View>
            <Text style={styles.progressText}>{safeProgression.toFixed(0)}%</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.packFooter}>
          <View style={styles.priceContainer}>
            <Ionicons name="pricetag" size={18} color={isOwned ? COLORS.gray400 : COLORS.primary} />
            <Text style={[styles.packPrice, isOwned && styles.packPriceOwned]}>
              {pack.prix_points} pts
            </Text>
          </View>
          <View style={styles.actionButton}>
            <Text style={[styles.actionText, isOwned && styles.actionTextOwned]}>
              {isOwned ? 'Accéder' : 'Voir plus'}
            </Text>
            <Ionicons 
              name={isOwned ? "play-circle" : "arrow-forward"} 
              size={16} 
              color={isOwned ? COLORS.secondary : COLORS.primary} 
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  gradientCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  balanceCard: {
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    marginHorizontal: SPACING.lg,
    ...SHADOWS.large,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: FONTS.sizes.lg,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  balanceAmount: {
    fontSize: FONTS.sizes.xxxl,
    color: COLORS.white,
    fontWeight: 'bold',
    marginTop: SPACING.sm,
  },
  balanceEquivalent: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xs,
  },
  balanceActions: {
    flexDirection: 'row',
    marginTop: SPACING.xl,
    gap: SPACING.xl,
  },
  balanceAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  balanceActionText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  statCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    flex: 1,
    ...SHADOWS.small,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  statTitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  packCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  packCardRecommended: {
    borderWidth: 2,
    borderColor: COLORS.secondary,
  },
  // AJOUT: Style pour les packs possédés
  packCardOwned: {
    borderWidth: 2,
    borderColor: COLORS.secondary,
    backgroundColor: COLORS.gray50,
  },
  recommendedBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: 4,
    zIndex: 10,
    ...SHADOWS.small,
  },
  recommendedText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  // AJOUT: Badge "Déjà possédé"
  ownedBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: 4,
    zIndex: 10,
    ...SHADOWS.small,
  },
  ownedText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  packImage: {
    width: '100%',
    height: 150,
  },
  // AJOUT: Opacité réduite pour l'image des packs possédés
  packImageOwned: {
    opacity: 0.7,
  },
  packImagePlaceholder: {
    width: '100%',
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  packContent: {
    padding: SPACING.md,
  },
  packHeader: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  packBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  packBadgePurchased: {
    backgroundColor: COLORS.secondary,
  },
  packBadgeText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.white,
    fontWeight: '600',
  },
  packName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  packCategory: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  packDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryLight,
    gap: 4,
  },
  infoPillText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.gray700,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.full,
  },
  progressText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  packFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  packPrice: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  // AJOUT: Style pour le prix des packs possédés
  packPriceOwned: {
    color: COLORS.gray400,
    textDecorationLine: 'line-through',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  // AJOUT: Style pour le texte d'action des packs possédés
  actionTextOwned: {
    color: COLORS.secondary,
  },
});