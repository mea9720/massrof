import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FinanceProvider, useFinance } from './src/context/FinanceContext';
import AppNavigator from './src/navigation/AppNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';

const MainApp = () => {
  const { loading, isFirstTime } = useFinance();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  if (isFirstTime) {
    return <OnboardingScreen />;
  }

  return <AppNavigator />;
};

export default function App() {
  return (
    <SafeAreaProvider>
      <FinanceProvider>
        <MainApp />
        <StatusBar style="auto" />
      </FinanceProvider>
    </SafeAreaProvider>
  );
}
