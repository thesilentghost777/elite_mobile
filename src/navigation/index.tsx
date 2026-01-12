// ============================================
// navigation/index.tsx - Version avec Bibliothèque & Forum (menu statique)
// ============================================

import React from 'react';
import { View, Platform, StatusBar } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

// Auth Screens
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';

// Correspondence Screens
import { CorrespondenceScreen } from '../screens/correspondence/CorrespondenceScreen';
import { CorrespondenceResultsScreen } from '../screens/correspondence/CorrespondenceResultsScreen';
import { PathChoiceScreen } from '../screens/correspondence/PathChoiceScreen';

// Main Screens
import { DashboardScreen } from '../screens/main/DashboardScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { RoadmapScreen } from '../screens/main/RoadmapScreen';

// Course Screens
import { PacksScreen } from '../screens/courses/PacksScreen';
import { PackDetailsScreen } from '../screens/courses/PackDetailsScreen';
import { MyPacksScreen } from '../screens/courses/MyPacksScreen';
import { PackModulesScreen } from '../screens/courses/PackModulesScreen';
import { ModuleChaptersScreen } from '../screens/courses/ModuleChaptersScreen';
import { ChapterLessonsScreen } from '../screens/courses/ChapterLessonsScreen';
import { LessonScreen } from '../screens/courses/LessonScreen';
import { QuizScreen } from '../screens/courses/QuizScreen';

// Wallet Screens
import { WalletScreen } from '../screens/wallet/WalletScreen';
import { DepositScreen } from '../screens/wallet/DepositScreen';
import { CashCodeScreen } from '../screens/wallet/CashCodeScreen';
import { TransferScreen } from '../screens/wallet/TransferScreen';
import { TransactionsScreen } from '../screens/wallet/TransactionsScreen';

// Library Screen
import { LibraryScreen } from '../screens/library/LibraryScreen';

// Other Screens
import { ReferralScreen } from '../screens/referral/ReferralScreen';
import { FAQScreen } from '../screens/other/FAQScreen';
import { JobsScreen } from '../screens/other/JobsScreen';
import { ContestsScreen } from '../screens/other/ContestsScreen';

const Stack = createNativeStackNavigator();
const Tab = createMaterialTopTabNavigator();

// Calcul de la hauteur de la status bar
const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0;
const SAFE_TOP_PADDING = STATUS_BAR_HEIGHT + 10;

/**
 * Navigation par onglets en haut (Top Tabs) - Menu statique avec 5 onglets
 */
const TabNavigator = () => (
  <View style={{ flex: 1, paddingTop: SAFE_TOP_PADDING, backgroundColor: COLORS.white }}>
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: COLORS.white,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          height: 62,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray400,
        tabBarIndicatorStyle: {
          backgroundColor: COLORS.primary,
          height: 3,
        },
        tabBarLabelStyle: {
          fontWeight: '600',
          fontSize: 10,
          textTransform: 'none',
          marginTop: 1,
        },
        tabBarItemStyle: {
          paddingVertical: 6,
        },
        tabBarPressColor: COLORS.primary + '15',
        tabBarPressOpacity: 0.8,
        swipeEnabled: true,
        tabBarScrollEnabled: false, // Menu statique
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Accueil',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={20}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Packs"
        component={PacksScreen}
        options={{
          tabBarLabel: 'Formations',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? 'book' : 'book-outline'}
              size={20}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="MyPacks"
        component={MyPacksScreen}
        options={{
          tabBarLabel: 'Mes cours',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? 'school' : 'school-outline'}
              size={20}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          tabBarLabel: 'Biblio',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? 'library' : 'library-outline'}
              size={20}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Roadmap"
        component={RoadmapScreen}
        options={{
          tabBarLabel: 'Roadmap',
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? 'map' : 'map-outline'}
              size={20}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  </View>
);

/**
 * Navigateur d'authentification
 */
export const AuthNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

/**
 * Navigateur pour le questionnaire de correspondance et choix de parcours
 */
interface CorrespondenceNavigatorProps {
  initialScreen?: 'Correspondence' | 'CorrespondenceResults' | 'PathChoice';
}

export const CorrespondenceNavigator = ({
  initialScreen = 'Correspondence',
}: CorrespondenceNavigatorProps) => (
  <Stack.Navigator
    screenOptions={{ headerShown: false }}
    initialRouteName={initialScreen}
  >
    <Stack.Screen name="Correspondence" component={CorrespondenceScreen} />
    <Stack.Screen
      name="CorrespondenceResults"
      component={CorrespondenceResultsScreen}
    />
    <Stack.Screen name="PathChoice" component={PathChoiceScreen} />
  </Stack.Navigator>
);

/**
 * Navigateur principal de l'application (après authentification complète)
 */
export const MainNavigator = () => (
  <Stack.Navigator 
    screenOptions={{ 
      headerShown: false,
      animation: 'slide_from_right',
    }}
  >
    {/* Onglets principaux en haut */}
    <Stack.Screen name="MainTabs" component={TabNavigator} />

    {/* Profile */}
    <Stack.Screen 
      name="Profile" 
      component={ProfileScreen}
      options={{
        animation: 'slide_from_bottom',
      }}
    />

    {/* Correspondence (au cas où on y revient) */}
    <Stack.Screen name="Correspondence" component={CorrespondenceScreen} />
    <Stack.Screen
      name="CorrespondenceResults"
      component={CorrespondenceResultsScreen}
    />
    <Stack.Screen name="PathChoice" component={PathChoiceScreen} />

    {/* Course Screens */}
    <Stack.Screen name="PackDetails" component={PackDetailsScreen} />
    <Stack.Screen name="PackModules" component={PackModulesScreen} />
    <Stack.Screen name="ModuleChapters" component={ModuleChaptersScreen} />
    <Stack.Screen name="ChapterLessons" component={ChapterLessonsScreen} />
    <Stack.Screen name="Lesson" component={LessonScreen} />
    <Stack.Screen name="Quiz" component={QuizScreen} />

    {/* Wallet Screens */}
    <Stack.Screen name="Wallet" component={WalletScreen} />
    <Stack.Screen name="Deposit" component={DepositScreen} />
    <Stack.Screen name="CashCode" component={CashCodeScreen} />
    <Stack.Screen name="Transfer" component={TransferScreen} />
    <Stack.Screen name="Transactions" component={TransactionsScreen} />

    {/* Other Screens */}
    <Stack.Screen name="Referral" component={ReferralScreen} />
    <Stack.Screen name="FAQ" component={FAQScreen} />
    <Stack.Screen name="Jobs" component={JobsScreen} />
    <Stack.Screen name="Contests" component={ContestsScreen} />
  </Stack.Navigator>
);