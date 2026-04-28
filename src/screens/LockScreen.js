import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import { Lock, Delete } from 'lucide-react-native';

const LockScreen = ({ onUnlock }) => {
  const { pin, isDarkMode } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const [entry, setEntry] = useState('');

  const handlePress = (num) => {
    if (entry.length < 4) {
      setEntry(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setEntry(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    if (entry.length === 4) {
      if (entry === pin) {
        onUnlock();
      } else {
        Alert.alert('خطأ', 'رمز PIN غير صحيح');
        setEntry('');
      }
    }
  }, [entry]);

  const renderDigit = (num) => (
    <TouchableOpacity 
      style={[styles.digitBtn, { backgroundColor: theme.card, borderColor: theme.border }]} 
      onPress={() => handlePress(num)}
    >
      <Text style={[styles.digitText, { color: theme.text }]}>{num}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.lockIcon, { backgroundColor: theme.primary + '20' }]}>
          <Lock size={40} color={theme.primary} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>أدخل رمز PIN</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>لفتح تطبيق مصروف</Text>
      </View>

      <View style={styles.dotsRow}>
        {[1, 2, 3, 4].map((i) => (
          <View 
            key={i} 
            style={[
              styles.dot, 
              { borderColor: theme.primary },
              entry.length >= i && { backgroundColor: theme.primary }
            ]} 
          />
        ))}
      </View>

      <View style={styles.keypad}>
        <View style={styles.row}>
          {renderDigit('1')}
          {renderDigit('2')}
          {renderDigit('3')}
        </View>
        <View style={styles.row}>
          {renderDigit('4')}
          {renderDigit('5')}
          {renderDigit('6')}
        </View>
        <View style={styles.row}>
          {renderDigit('7')}
          {renderDigit('8')}
          {renderDigit('9')}
        </View>
        <View style={styles.row}>
          <View style={styles.digitBtn} />
          {renderDigit('0')}
          <TouchableOpacity style={styles.digitBtn} onPress={handleDelete}>
            <Delete size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  lockIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  dotsRow: {
    flexDirection: 'row',
    marginBottom: 50,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    marginHorizontal: 10,
  },
  keypad: {
    width: '100%',
    paddingHorizontal: 30,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  digitBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  digitText: {
    fontSize: 28,
    fontWeight: '600',
  }
});

export default LockScreen;
