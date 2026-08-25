import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card } from '../../components';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface FAQScreenProps {
  navigation: any;
}

const FAQ_DATA = [
  {
    category: 'Compte & Inscription',
    icon: 'person-circle',
    questions: [
      {
        q: 'Comment créer un compte ?',
        a: 'Téléchargez l\'application, cliquez sur "S\'inscrire", remplissez le formulaire avec vos informations personnelles et un code de parrainage (obligatoire).',
      },
      {
        q: 'Qu\'est-ce que le code de parrainage ?',
        a: 'Le code de parrainage est un code unique qui permet de vous lier à un parrain. Chaque inscription avec votre code vous rapporte des points bonus.',
      },
      {
        q: 'Comment modifier mes informations ?',
        a: 'Allez dans Profil > Cliquez sur l\'icône de modification > Modifiez vos informations > Enregistrez.',
      },
    ],
  },
  {
    category: 'Correspondance & Profils',
    icon: 'school',
    questions: [
      {
        q: 'Qu\'est-ce que le formulaire de correspondance ?',
        a: 'C\'est un questionnaire de 20 questions qui analyse votre personnalité et vos préférences pour vous recommander les profils métiers les plus adaptés.',
      },
      {
        q: 'Puis-je refaire le test de correspondance ?',
        a: 'Non, le test ne peut être fait qu\'une seule fois lors de votre première connexion.',
      },
      {
        q: 'Comment choisir mon parcours ?',
        a: 'Après le test, on vous propose 5 profils recommandés. Choisissez celui qui vous convient ou sélectionnez un autre profil de votre choix.',
      },
    ],
  },
  {
    category: 'Formations & Packs',
    icon: 'book',
    questions: [
      {
        q: 'Comment acheter une formation ?',
        a: 'Allez dans l\'onglet Formations, sélectionnez un pack, choisissez la durée souhaitée et confirmez l\'achat avec vos points.',
      },
      {
        q: 'Comment fonctionne la progression et les quiz ?',
        a: 'Les formations sont structurées en Modules contenant des leçons. Si un module a un quiz, vous devez obtenir au moins 14/20 pour débloquer le module suivant (ou parrainer si note entre 10 et 14). Si le module n\'a pas de quiz, il est automatiquement validé dès que toutes ses leçons sont terminées !',
      },
      {
        q: 'Que se passe-t-il si j\'échoue au quiz ?',
        a: 'Vous pouvez recommencer le quiz pour améliorer votre note ou parrainer de nouveaux membres si votre score atteint le palier de parrainage (10/20).',
      },
    ],
  },
  {
    category: 'Portefeuille & Paiements',
    icon: 'wallet',
    questions: [
      {
        q: 'Comment recharger mon compte ?',
        a: 'Allez dans Portefeuille > Recharger > Entrez le montant > Confirmez.',
      },
      {
        q: 'Qu\'est-ce qu\'un code caisse ?',
        a: 'C\'est un code généré par l\'administration qui vous permet de recharger votre compte. Chaque code ne peut être utilisé qu\'une seule fois.',
      },
      {
        q: 'Comment transférer des points ?',
        a: 'Allez dans Portefeuille > Transférer > Entrez le numéro du destinataire > Confirmez après vérification.',
      },
    ],
  },
  {
    category: 'Diplômes & Certifications',
    icon: 'ribbon',
    questions: [
      {
        q: 'Les formations donnent-elles un diplôme ?',
        a: 'Oui ! Après avoir terminé une formation, vous pouvez passer l\'examen national au centre CFPAM de votre ville pour obtenir un diplôme reconnu par le MINEFOP.',
      },
      {
        q: 'Quels diplômes sont disponibles ?',
        a: 'Selon la formation et la durée choisie : AQP (Attestation de Qualification Professionnelle) ou CQP (Certificat de Qualification Professionnelle).',
      },
      {
        q: 'Comment m\'inscrire à l\'examen ?',
        a: 'Contactez-nous via WhatsApp au +237 659 292 001 après avoir terminé votre formation en ligne.',
      },
    ],
  },
];

export const FAQScreen: React.FC<FAQScreenProps> = ({ navigation }) => {
  const [expandedCategory, setExpandedCategory] = useState<number | null>(0);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFAQ = searchQuery
    ? FAQ_DATA.map(cat => ({
        ...cat,
        questions: cat.questions.filter(
          q =>
            q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.a.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      })).filter(cat => cat.questions.length > 0)
    : FAQ_DATA;

  const openWhatsApp = () => {
    Linking.openURL('https://wa.me/237696087354?text=Bonjour, j\'ai une question concernant Elite 2.0');
  };

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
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
        <Text style={styles.headerTitle}>FAQ & Aide</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={COLORS.gray400} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher une question..."
            placeholderTextColor={COLORS.gray400}
          />
          {searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.gray400} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredFAQ.map((category, catIndex) => (
          <View key={catIndex} style={styles.categoryContainer}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => setExpandedCategory(expandedCategory === catIndex ? null : catIndex)}
            >
              <View style={styles.categoryIcon}>
                <Ionicons name={category.icon as any} size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.categoryTitle}>{category.category}</Text>
              <Ionicons
                name={expandedCategory === catIndex ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.gray400}
              />
            </TouchableOpacity>

            {expandedCategory === catIndex && (
              <View style={styles.questionsContainer}>
                {category.questions.map((item, qIndex) => {
                  const questionKey = `${catIndex}-${qIndex}`;
                  const isExpanded = expandedQuestion === questionKey;

                  return (
                    <TouchableOpacity
                      key={qIndex}
                      style={styles.questionItem}
                      onPress={() => setExpandedQuestion(isExpanded ? null : questionKey)}
                    >
                      <View style={styles.questionHeader}>
                        <Text style={styles.questionText}>{item.q}</Text>
                        <Ionicons
                          name={isExpanded ? 'remove-circle' : 'add-circle'}
                          size={22}
                          color={COLORS.primary}
                        />
                      </View>
                      {isExpanded && (
                        <Text style={styles.answerText}>{item.a}</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        ))}

        {/* Contact Support */}
        <Card style={styles.supportCard}>
          <View style={styles.supportIcon}>
            <Ionicons name="chatbubbles" size={32} color={COLORS.white} />
          </View>
          <Text style={styles.supportTitle}>Besoin d'aide ?</Text>
          <Text style={styles.supportText}>
            Notre équipe est disponible pour répondre à toutes vos questions.
          </Text>
          <TouchableOpacity style={styles.whatsappButton} onPress={openWhatsApp}>
            <Ionicons name="logo-whatsapp" size={22} color={COLORS.white} />
            <Text style={styles.whatsappText}>Contacter sur WhatsApp</Text>
          </TouchableOpacity>
        </Card>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Elite 2.0 - Votre avenir commence ici</Text>
          <TouchableOpacity onPress={() => Linking.openURL('https://techforgesolution237.site')}>
            <Text style={styles.footerLink}>Powered by TF237</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
   </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  searchContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    ...SHADOWS.medium,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  categoryContainer: {
    marginBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    ...SHADOWS.medium,
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  categoryTitle: {
    flex: 1,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.black,
  },
  questionsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  questionItem: {
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  questionText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    color: COLORS.black,
    marginRight: SPACING.sm,
  },
  answerText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    lineHeight: 22,
    marginTop: SPACING.sm,
    paddingLeft: SPACING.sm,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.primary,
  },
  supportCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
  },
  supportIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  supportTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  supportText: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
  },
  whatsappText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  footerText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
  },
  footerLink: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
});
