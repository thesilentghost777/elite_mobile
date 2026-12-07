import React from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';

const PROMO_VIDEO_URL = 'https://cfpamnetwork.com/Pub/elite.mp4';

const videoPage = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <style>
      html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #06102b; }
      video { display: block; width: 100%; height: 100%; object-fit: contain; background: #06102b; }
    </style>
  </head>
  <body>
    <video controls playsinline preload="metadata" aria-label="Découvrez le CFPAM">
      <source src="${PROMO_VIDEO_URL}" type="video/mp4" />
      Votre navigateur ne prend pas en charge la lecture vidéo.
    </video>
  </body>
</html>`;

export const CfPamVideoScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
    <StatusBar barStyle="light-content" />
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} accessibilityLabel="Retour">
        <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
      </TouchableOpacity>
      <Text style={styles.title}>{'Découvrez le CFPAM'}</Text>
      <View style={styles.backButton} />
    </View>
    <View style={styles.player}>
      <WebView
        source={{ html: videoPage, baseUrl: 'https://cfpamnetwork.com/' }}
        style={styles.webView}
        javaScriptEnabled
        domStorageEnabled
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction
        scrollEnabled={false}
        bounces={false}
        originWhitelist={['*']}
      />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#06102B' },
  header: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 },
  backButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  player: { flex: 1, backgroundColor: '#06102B' },
  webView: { flex: 1, backgroundColor: '#06102B' },
});
