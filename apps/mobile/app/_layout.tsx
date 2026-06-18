import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';
import 'react-native-reanimated';
import '../global.css'; // NativeWind
import '../src/lib/i18n'; // i18n initialization

import { CartProvider } from '../src/lib/CartContext';
import { CardProvider } from '../src/lib/CardContext';
import { AuthProvider, useAuth } from '../src/lib/AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

const CustomLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#ffffff',
  },
};

const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#ffffff',
  },
};

function RootLayoutNav() {
  const { user, role, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inAdminGroup = segments[0] === '(admin)';
    const inBusinessGroup = segments[0] === '(business)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!user) {
      // If not logged in, force login (unless they are already going to registration or forgot password)
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
    } else {
      // Logged in! Check roles
      if (role === 'admin') {
        if (!inAdminGroup) {
          router.replace('/(admin)/dashboard');
        }
      } else if (role === 'business') {
        if (!inBusinessGroup) {
          router.replace('/(business)/dashboard');
        }
      } else {
        // Normal user
        if (!inTabsGroup && segments[0] !== 'offer' && segments[0] !== 'notifications') {
          router.replace('/(tabs)/home');
        }
      }
    }
  }, [user, role, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="large" color="#7B2FF7" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(admin)" />
      <Stack.Screen name="(business)" />
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <NavigationThemeProvider value={colorScheme === 'dark' ? CustomDarkTheme : CustomLightTheme}>
        <CartProvider>
          <CardProvider>
            <RootLayoutNav />
            <StatusBar style="auto" />
          </CardProvider>
        </CartProvider>
      </NavigationThemeProvider>
    </AuthProvider>
  );
}

