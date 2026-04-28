import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FinanceProvider, useFinance } from './src/context/FinanceContext';
import AppNavigator from './src/navigation/AppNavigator';
import LockScreen from './src/screens/LockScreen';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';

const MainApp = () => {
  const { isPinEnabled, loading, pin } = useFinance();
  const [unlocked, setUnlocked] = useState(false);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  if (isPinEnabled && pin && !unlocked) {
    return <LockScreen onUnlock={() => setUnlocked(true)} />;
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
