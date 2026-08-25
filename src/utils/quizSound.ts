import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Chargement sécurisé dynamique d'expo-av pour éviter tout crash si le module natif n'est pas encore lié
let AudioModule: any = null;
let isAudioAvailable = false;

try {
  const expoAv = require('expo-av');
  if (expoAv && expoAv.Audio) {
    AudioModule = expoAv.Audio;
    isAudioAvailable = true;
  }
} catch (err) {
  console.log('[QuizSound] expo-av native module not yet linked in this binary build.');
}

class QuizSoundService {
  private timerSound: any = null;
  private correctSound: any = null;
  private buzzerSound: any = null;
  private fanfareSound: any = null;
  private bgMusicSound: any = null;
  private isMuted: boolean = false;
  private isLoaded: boolean = false;

  constructor() {
    this.initAudioMode();
  }

  private async initAudioMode() {
    if (!isAudioAvailable || !AudioModule) return;
    try {
      await AudioModule.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
    } catch (e) {
      // Ignore
    }
  }

  public async preloadSounds() {
    if (this.isLoaded || !isAudioAvailable || !AudioModule) return;
    try {
      await this.initAudioMode();

      const [sTimer, sCorrect, sBuzzer, sFanfare, sBgMusic] = await Promise.all([
        // 1. Son du timer / tic-tac / alerte
        AudioModule.Sound.createAsync(
          require('../../assets/sounds/universfield-microwave-timer-117077.mp3'),
          { shouldPlay: false, volume: 0.8 }
        ).catch(() => null),

        // 2. Son de bonne réponse
        AudioModule.Sound.createAsync(
          require('../../assets/sounds/dragon-studio-correct-472358.mp3'),
          { shouldPlay: false, volume: 0.85 }
        ).catch(() => null),

        // 3. Son de mauvaise réponse / buzzer / élimination
        AudioModule.Sound.createAsync(
          require('../../assets/sounds/eritnhut1992-buzzer-or-wrong-answer-20582.mp3'),
          { shouldPlay: false, volume: 0.9 }
        ).catch(() => null),

        // 4. Son de fanfare victorieuse
        AudioModule.Sound.createAsync(
          require('../../assets/sounds/benkirb-fanfare-1-276819.mp3'),
          { shouldPlay: false, volume: 0.95 }
        ).catch(() => null),

        // 5. Musique de fond / Suspense en boucle
        AudioModule.Sound.createAsync(
          require('../../assets/sounds/quiz_bg_suspense.mp3'),
          { shouldPlay: false, isLooping: true, volume: 0.3 }
        ).catch(() => null),
      ]);

      this.timerSound = sTimer ? sTimer.sound : null;
      this.correctSound = sCorrect ? sCorrect.sound : null;
      this.buzzerSound = sBuzzer ? sBuzzer.sound : null;
      this.fanfareSound = sFanfare ? sFanfare.sound : null;
      this.bgMusicSound = sBgMusic ? sBgMusic.sound : null;
      this.isLoaded = true;
    } catch (error) {
      // Ignore
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.isMuted) {
      this.stopBackgroundMusic();
    } else {
      this.playBackgroundMusic();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopBackgroundMusic();
    } else {
      this.playBackgroundMusic();
    }
    return this.isMuted;
  }

  // ── Musique de fond (Suspense) ──
  public async playBackgroundMusic() {
    if (this.isMuted || !isAudioAvailable || !this.bgMusicSound) return;
    try {
      const status = await this.bgMusicSound.getStatusAsync();
      if (status.isLoaded && !status.isPlaying) {
        await this.bgMusicSound.playAsync().catch(() => {});
      }
    } catch (e) {
      // Ignore
    }
  }

  public async stopBackgroundMusic() {
    if (!isAudioAvailable || !this.bgMusicSound) return;
    try {
      const status = await this.bgMusicSound.getStatusAsync();
      if (status.isLoaded && status.isPlaying) {
        await this.bgMusicSound.stopAsync().catch(() => {});
      }
    } catch (e) {
      // Ignore
    }
  }

  // ── Bruit du chronomètre ──
  public async playTick() {
    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      // Note: On laisse le tick léger via haptics pour ne pas surcharger la musique de fond
    } catch (e) {
      // Ignore
    }
  }

  // ── Alerte des 10 dernières secondes ──
  public async playAlert() {
    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
      if (this.isMuted || !isAudioAvailable) return;
      if (this.timerSound) {
        await this.timerSound.replayAsync().catch(() => {});
      }
    } catch (e) {
      // Ignore
    }
  }

  // ── Buzzer / Élimination / Mauvaise Réponse / Temps Écoulé ──
  public async playBuzzer() {
    try {
      this.stopBackgroundMusic();
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }
      if (this.isMuted || !isAudioAvailable) return;
      if (this.buzzerSound) {
        await this.buzzerSound.replayAsync().catch(() => {});
      }
    } catch (e) {
      // Ignore
    }
  }

  // ── Bonne Réponse / Palier Validé ──
  public async playCorrect() {
    try {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      if (this.isMuted || !isAudioAvailable) return;
      if (this.correctSound) {
        await this.correctSound.replayAsync().catch(() => {});
      }
    } catch (e) {
      // Ignore
    }
  }

  // ── Fanfare Victorieuse (Grand Chelem / Qualification) ──
  public async playFanfare() {
    try {
      this.stopBackgroundMusic();
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      if (this.isMuted || !isAudioAvailable) return;
      if (this.fanfareSound) {
        await this.fanfareSound.replayAsync().catch(() => {});
      }
    } catch (e) {
      // Ignore
    }
  }

  public async unloadSounds() {
    try {
      if (this.timerSound) await this.timerSound.unloadAsync().catch(() => {});
      if (this.buzzerSound) await this.buzzerSound.unloadAsync().catch(() => {});
      if (this.correctSound) await this.correctSound.unloadAsync().catch(() => {});
      if (this.fanfareSound) await this.fanfareSound.unloadAsync().catch(() => {});
      if (this.bgMusicSound) await this.bgMusicSound.unloadAsync().catch(() => {});
    } catch (e) {
      // Ignore
    } finally {
      this.timerSound = null;
      this.buzzerSound = null;
      this.correctSound = null;
      this.fanfareSound = null;
      this.bgMusicSound = null;
      this.isLoaded = false;
    }
  }
}

export const quizSound = new QuizSoundService();
