import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface LessonScreenProps {
  navigation: any;
  route: any;
}

export const LessonScreen: React.FC<LessonScreenProps> = ({ navigation, route }) => {
  const { lessonId } = route.params;
  const { currentLesson, fetchLesson, completeLesson, fetchChapterLessons, isLoading } = useCourseStore();
  const [showVideo, setShowVideo] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [showWebView, setShowWebView] = useState(false);

  useEffect(() => {
    loadLesson();
  }, [lessonId]);

  const loadLesson = async () => {
    await fetchLesson(lessonId);
  };

  const handleComplete = async () => {
    if (!currentLesson) return;
    
    setCompleting(true);
    try {
      await completeLesson(lessonId);
      
      // ✅ CORRECTION 1: Recharger les leçons du chapitre pour mettre à jour l'état
      if (currentLesson.chapter?.id) {
        await fetchChapterLessons(currentLesson.chapter.id);
      }
      
      Alert.alert('Succès', 'Leçon marquée comme complétée !', [
        { 
          text: 'OK', 
          onPress: () => {
            if (currentLesson?.next_lesson?.id) {
              navigation.replace('Lesson', { lessonId: currentLesson.next_lesson.id });
            } else {
              // Retourner à la liste des leçons
              navigation.goBack();
            }
          }
        }
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la validation');
    } finally {
      setCompleting(false);
    }
  };

  // ✅ CORRECTION 3: Ouvrir le cours web dans WebView
  const openWebCourse = () => {
    setShowWebView(true);
  };

  if (!currentLesson) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chargement...</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>
      </View>
    );
  }

  // Conversion d'URL vidéo pour embed
  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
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
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle} numberOfLines={1}>{currentLesson.titre}</Text>
          {currentLesson.duree_minutes > 0 && (
            <Text style={styles.headerSubtitle}>{currentLesson.duree_minutes} minutes</Text>
          )}
        </View>
        {currentLesson.is_completed && (
          <View style={styles.completedBadge}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
          </View>
        )}
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Video Section */}
        {currentLesson.url_video && (
          <Card style={styles.videoCard}>
            {showVideo ? (
              <View style={styles.videoContainer}>
                <WebView
                  source={{ uri: getEmbedUrl(currentLesson.url_video) }}
                  style={styles.video}
                  allowsFullscreenVideo={true}
                  mediaPlaybackRequiresUserAction={false}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  startInLoadingState={true}
                />
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.videoPlaceholder}
                onPress={() => setShowVideo(true)}
              >
                <View style={styles.playButton}>
                  <Ionicons name="play" size={40} color={COLORS.white} />
                </View>
                <Text style={styles.videoText}>Regarder la vidéo</Text>
              </TouchableOpacity>
            )}
          </Card>
        )}

        {/* Web Link - url_web (cours en ligne dans webview) */}
        {currentLesson.url_web && (
          <TouchableOpacity onPress={() => setShowWebView(true)}>
            <Card style={styles.webCard}>
              <View style={styles.webIcon}>
                <Ionicons name="globe" size={24} color={COLORS.primary} />
              </View>
              <View style={styles.webContent}>
                <Text style={styles.webTitle}>Ouvrir le cours</Text>
                <Text style={styles.webUrl} numberOfLines={1}>
                  {currentLesson.url_web}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
            </Card>
          </TouchableOpacity>
        )}

        {/* Content */}
        {currentLesson.contenu_texte && (
          <Card style={styles.contentCard}>
            <Text style={styles.contentText}>{currentLesson.contenu_texte}</Text>
          </Card>
        )}

        {/* Navigation */}
        <View style={styles.navigation}>
          {currentLesson.previous_lesson?.id && (
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.replace('Lesson', { lessonId: currentLesson.previous_lesson?.id })}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
              <Text style={styles.navText}>Précédent</Text>
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }} />
          {currentLesson.next_lesson?.id && (
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => navigation.replace('Lesson', { lessonId: currentLesson.next_lesson?.id })}
            >
              <Text style={styles.navText}>Suivant</Text>
              <Ionicons name="arrow-forward" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Complete Button */}
        {!currentLesson.is_completed && (
          <Button
            title="Marquer comme terminé"
            onPress={handleComplete}
            loading={completing}
            style={styles.completeButton}
          />
        )}
      </ScrollView>

      {/* ✅ CORRECTION 3: Modal WebView pour cours en ligne */}
      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={() => setShowWebView(false)}
      >
        <View style={styles.webViewModal}>
          <View style={styles.webViewHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowWebView(false)}
            >
              <Ionicons name="close" size={28} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.webViewTitle} numberOfLines={1}>
              {currentLesson.titre}
            </Text>
            <View style={{ width: 28 }} />
          </View>
          <WebView
            source={{ uri: currentLesson.url_web || '' }}
            style={styles.webView}
            startInLoadingState={true}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            scalesPageToFit={true}
          />
        </View>
      </Modal>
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
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  completedBadge: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 2,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  videoCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  videoContainer: {
    height: 220,
  },
  video: {
    flex: 1,
  },
  videoPlaceholder: {
    height: 200,
    backgroundColor: COLORS.gray700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  videoText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.white,
    fontWeight: '500',
  },
  webCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  webIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  webContent: {
    flex: 1,
  },
  webTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.black,
  },
  webUrl: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  contentCard: {
    marginBottom: SPACING.lg,
  },
  contentText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray700,
    lineHeight: 24,
  },
  navigation: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    padding: SPACING.md,
  },
  navText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.primary,
    fontWeight: '500',
  },
  completeButton: {
    marginBottom: SPACING.xxl,
  },
  webViewModal: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primary,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  webViewTitle: {
    flex: 1,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  webView: {
    flex: 1,
  },
});