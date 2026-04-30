import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Vibration, StatusBar, Modal, TextInput,
  TouchableWithoutFeedback, Alert
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS } from '../constants/theme';
import { Lock, Delete, ShieldCheck, HelpCircle, X, CheckCircle2 } from 'lucide-react-native';

const LockScreen = ({ onUnlock }) => {
  const { pin, isDarkMode, securityQuestion, securityAnswer } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Recovery Modal State
  const [recoveryVisible, setRecoveryVisible] = useState(false);
  const [recoveryAnswer, setRecoveryAnswer] = useState('');

  const shake = () => {
    Vibration.vibrate(400);
    setError(true);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
    ]).start();
    
    setTimeout(() => {
      setCode('');
      setError(false);
    }, 1000);
  };

  const handlePress = (num) => {
    if (code.length < 4) {
      const newCode = code + num;
      setCode(newCode);
      if (newCode.length === 4) {
        if (newCode === pin) {
          onUnlock();
        } else {
          shake();
        }
      }
    }
  };

  const handleDelete = () => {
    setCode(code.slice(0, -1));
  };

  const handleRecovery = () => {
    if (recoveryAnswer.trim().toLowerCase() === securityAnswer.trim().toLowerCase()) {
      setRecoveryVisible(false);
      Alert.alert(
        'تم التحقق بنجاح',
        `رمز الـ PIN الخاص بك هو: ${pin}\nيرجى حفظه جيداً أو تغييره من الإعدادات.`,
        [{ text: 'فهمت، دخول', onPress: onUnlock }]
      );
    } else {
      Vibration.vibrate(500);
      Alert.alert('خطأ', 'الإجابة غير صحيحة، يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <View style={[styles.iconBg, { backgroundColor: theme.primary + '15' }]}>
          <Lock size={32} color={theme.primary} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>مرحباً بك في مصروف</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>أدخل رمز PIN للمتابعة</Text>
      </View>

      <Animated.View style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { borderColor: theme.primary },
              code.length >= i && { backgroundColor: theme.primary },
              error && { backgroundColor: '#EF4444', borderColor: '#EF4444' }
            ]}
          />
        ))}
      </Animated.View>

      <View style={styles.keypad}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <TouchableOpacity
            key={num}
            style={[styles.key, { backgroundColor: theme.card }]}
            onPress={() => handlePress(num.toString())}
          >
            <Text style={[styles.keyText, { color: theme.text }]}>{num}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity 
          style={styles.key} 
          onPress={() => securityAnswer ? setRecoveryVisible(true) : Alert.alert('تنبيه', 'لم يتم تعيين سؤال أمان مسبقاً')}
        >
          <HelpCircle size={24} color={theme.textSecondary} />
          <Text style={{fontSize: 10, color: theme.textSecondary, marginTop: 4}}>نسيت؟</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.key, { backgroundColor: theme.card }]}
          onPress={() => handlePress('0')}
        >
          <Text style={[styles.keyText, { color: theme.text }]}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.key} onPress={handleDelete}>
          <Delete size={24} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <ShieldCheck size={16} color={theme.success} />
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>بياناتك مشفرة ومحمية محلياً</Text>
      </View>

      {/* ── Recovery Modal ── */}
      <Modal visible={recoveryVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setRecoveryVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>استعادة رمز PIN</Text>
                  <TouchableOpacity onPress={() => setRecoveryVisible(false)}>
                    <X size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.recoveryBox}>
                  <HelpCircle size={40} color={theme.primary} style={{ marginBottom: 15 }} />
                  <Text style={[styles.questionLabel, { color: theme.textSecondary }]}>سؤال الأمان الخاص بك:</Text>
                  <Text style={[styles.questionText, { color: theme.text }]}>{securityQuestion}</Text>
                  
                  <TextInput
                    style={[styles.recoveryInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                    placeholder="اكتب الإجابة السرية هنا..."
                    placeholderTextColor={theme.textSecondary}
                    value={recoveryAnswer}
                    onChangeText={setRecoveryAnswer}
                    autoFocus
                  />

                  <TouchableOpacity 
                    style={[styles.verifyBtn, { backgroundColor: theme.primary }]}
                    onPress={handleRecovery}
                  >
                    <CheckCircle2 size={20} color="#fff" />
                    <Text style={styles.verifyBtnText}>تحقق واستعادة</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 40, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 50 },
  iconBg: { width: 80, height: 80, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 14 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginBottom: 60 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20 },
  key: { width: '28%', aspectRatio: 1, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  keyText: { fontSize: 24, fontWeight: 'bold' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 60, gap: 8 },
  footerText: { fontSize: 12 },

  // Recovery Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 25 },
  modalContent: { borderRadius: 30, padding: 25, alignItems: 'center' },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  recoveryBox: { width: '100%', alignItems: 'center' },
  questionLabel: { fontSize: 12, marginBottom: 5 },
  questionText: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 25, paddingHorizontal: 10 },
  recoveryInput: { width: '100%', height: 55, borderRadius: 15, borderWidth: 1, paddingHorizontal: 15, textAlign: 'right', fontSize: 16, marginBottom: 20 },
  verifyBtn: { width: '100%', height: 55, borderRadius: 15, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 10 },
  verifyBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default LockScreen;
