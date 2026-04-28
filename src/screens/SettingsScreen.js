import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Switch, TouchableOpacity,
  ScrollView, TextInput, Alert, Modal, TouchableWithoutFeedback,
  Animated, Platform
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  Moon, Sun, Languages, Plus, Trash2, Lock,
  Briefcase, User, RefreshCw, X, Check, CheckCircle2,
  AlertTriangle, ArrowLeftRight
} from 'lucide-react-native';

const SettingsScreen = () => {
  const {
    isDarkMode,
    toggleTheme,
    isRTL,
    toggleRTL,
    categories,
    addCategory,
    deleteCategory,
    pin,
    setPin,
    isPinEnabled,
    togglePin,
    userType,
    setUserType
  } = useFinance();

  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const [newCat, setNewCat] = useState('');
  const [catType, setCatType] = useState('expense');
  const [tempPin, setTempPin] = useState(pin || '');

  // Custom Switch Modal State
  const [switchModalVisible, setSwitchModalVisible] = useState(false);
  
  // Success Toast Animation State
  const [showSuccess, setShowSuccess] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const triggerSuccessToast = () => {
    setShowSuccess(true);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 20, tension: 50, friction: 7, useNativeDriver: true })
    ]).start();

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: -100, duration: 400, useNativeDriver: true })
      ]).start(() => setShowSuccess(false));
    }, 3000);
  };

  const handleConfirmSwitch = () => {
    const nextType = userType === 'business' ? 'personal' : 'business';
    setUserType(nextType);
    setSwitchModalVisible(false);
    setTimeout(() => {
      triggerSuccessToast();
    }, 500);
  };

  const handleSetPin = () => {
    if (tempPin.length === 4) {
      setPin(tempPin);
      Alert.alert('نجاح', 'تم حفظ رمز PIN بنجاح');
    } else {
      Alert.alert('خطأ', 'يجب أن يكون رمز PIN من 4 أرقام');
    }
  };

  const handleAddCategory = () => {
    if (!newCat.trim()) return;
    addCategory(catType, newCat.trim());
    setNewCat('');
  };

  const confirmDelete = (type, name) => {
    Alert.alert(
      isRTL ? 'حذف الفئة' : 'Delete Category',
      isRTL ? `هل أنت متأكد من حذف "${name}"؟` : `Are you sure you want to delete "${name}"?`,
      [
        { text: isRTL ? 'إلغاء' : 'Cancel', style: 'cancel' },
        { text: isRTL ? 'حذف' : 'Delete', style: 'destructive', onPress: () => deleteCategory(type, name) }
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* ── Success Toast ── */}
      {showSuccess && (
        <Animated.View style={[
          styles.successToast, 
          { 
            backgroundColor: theme.success, 
            opacity: fadeAnim, 
            transform: [{ translateY: slideAnim }] 
          }
        ]}>
          <CheckCircle2 size={24} color="#fff" />
          <View style={styles.toastTextContainer}>
            <Text style={styles.toastTitle}>تم التبديل بنجاح!</Text>
            <Text style={styles.toastSub}>تم تحديث واجهة التطبيق لتناسب اختيارك الجديد.</Text>
          </View>
        </Animated.View>
      )}

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Account Type Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>
            وضع استخدام التطبيق
          </Text>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.accountTypeCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setSwitchModalVisible(true)}
          >
            <View style={[styles.typeIconContainer, { backgroundColor: userType === 'business' ? theme.primary + '15' : COLORS.light.success + '15' }]}>
              {userType === 'business' ? <Briefcase size={26} color={theme.primary} /> : <User size={26} color={COLORS.light.success} />}
            </View>

            <View style={styles.typeInfo}>
              <Text style={[styles.typeMainLabel, { color: theme.text }]}>
                {userType === 'business' ? 'وضع المحل التجاري (كامل)' : 'وضع الاستخدام الشخصي (مبسط)'}
              </Text>
              <Text style={[styles.typeSubLabel, { color: theme.textSecondary }]}>
                اضغط للتبديل بين أوضاع العرض
              </Text>
            </View>

            <View style={[styles.syncIcon, { backgroundColor: theme.background }]}>
              <RefreshCw size={16} color={theme.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>
            الأمان والحماية
          </Text>

          <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
            <View style={[styles.iconLabel, { flexDirection: 'row-reverse' }]}>
              <Lock size={20} color={theme.text} />
              <Text style={[styles.label, { color: theme.text, marginRight: 12 }]}>
                تفعيل قفل PIN
              </Text>
            </View>
            <Switch
              value={isPinEnabled}
              onValueChange={(val) => {
                if (val && !pin) {
                  Alert.alert('تنبيه', 'يرجى تعيين رمز PIN أولاً');
                } else {
                  togglePin(val);
                }
              }}
            />
          </View>

          <View style={[styles.addInputRow, { flexDirection: 'row-reverse', marginTop: 10 }]}>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border, textAlign: 'center', fontSize: 20, letterSpacing: 10 }]}
              placeholder="****"
              placeholderTextColor={theme.textSecondary}
              value={tempPin}
              onChangeText={setTempPin}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
            />
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: theme.primary, width: 80 }]}
              onPress={handleSetPin}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>حفظ</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>
            المظهر واللغة
          </Text>

          <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
            <View style={[styles.iconLabel, { flexDirection: 'row-reverse' }]}>
              {isDarkMode ? <Moon size={20} color={theme.text} /> : <Sun size={20} color={theme.text} />}
              <Text style={[styles.label, { color: theme.text, marginRight: 12 }]}>
                الوضع الليلي
              </Text>
            </View>
            <Switch value={isDarkMode} onValueChange={toggleTheme} />
          </View>

          <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
            <View style={[styles.iconLabel, { flexDirection: 'row-reverse' }]}>
              <Languages size={20} color={theme.text} />
              <Text style={[styles.label, { color: theme.text, marginRight: 12 }]}>
                من اليمين لليسار (RTL)
              </Text>
            </View>
            <Switch value={isRTL} onValueChange={toggleRTL} />
          </View>
        </View>

        {/* Category Management */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>
            إدارة الفئات
          </Text>

          <View style={[styles.typeToggle, { backgroundColor: theme.card, flexDirection: 'row-reverse' }]}>
            <TouchableOpacity
              style={[styles.typeBtn, catType === 'expense' && { backgroundColor: theme.primary }]}
              onPress={() => setCatType('expense')}
            >
              <Text style={[styles.typeText, catType === 'expense' && { color: '#fff' }]}>مصروف</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, catType === 'income' && { backgroundColor: theme.primary }]}
              onPress={() => setCatType('income')}
            >
              <Text style={[styles.typeText, catType === 'income' && { color: '#fff' }]}>دخل</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.addInputRow, { flexDirection: 'row-reverse' }]}>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border, textAlign: 'right' }]}
              placeholder="فئة جديدة..."
              placeholderTextColor={theme.textSecondary}
              value={newCat}
              onChangeText={setNewCat}
            />
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
              onPress={handleAddCategory}
            >
              <Plus size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.categoriesContainer}>
            {categories[catType].map((name) => (
              <View key={name} style={[styles.catItem, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
                <Text style={[styles.catName, { color: theme.text }]}>{name}</Text>
                <TouchableOpacity onPress={() => confirmDelete(catType, name)}>
                  <Trash2 size={18} color={COLORS.light.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Custom Switch Confirmation Modal ── */}
      <Modal
        visible={switchModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSwitchModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setSwitchModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                <View style={[styles.modalIconBg, { backgroundColor: theme.primaryLight }]}>
                  <ArrowLeftRight size={36} color={theme.primary} />
                </View>
                
                <Text style={[styles.modalTitle, { color: theme.text }]}>تبديل وضع الاستخدام</Text>
                <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
                  أنت الآن في وضع <Text style={{fontWeight:'bold', color: theme.primary}}>{userType === 'business' ? 'المحل التجاري' : 'الاستخدام الشخصي'}</Text>.
                  {"\n"}هل تريد الانتقال إلى الوضع الآخر؟ سيتم تحديث القوائم والواجهات فوراً.
                </Text>

                <View style={styles.modalActions}>
                  <TouchableOpacity 
                    style={[styles.confirmBtn, { backgroundColor: theme.primary }]} 
                    onPress={handleConfirmSwitch}
                  >
                    <Text style={styles.confirmBtnText}>تأكيد التبديل</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.cancelBtn, { borderColor: theme.border }]} 
                    onPress={() => setSwitchModalVisible(false)}
                  >
                    <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>إلغاء</Text>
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
  container: { flex: 1 },
  // Success Toast
  successToast: {
    position: 'absolute', top: 20, left: 20, right: 20, zIndex: 9999,
    flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 20,
    elevation: 10, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, shadowColor: '#000',
  },
  toastTextContainer: { marginRight: 12, flex: 1, alignItems: 'flex-end' },
  toastTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  toastSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 2 },

  section: { padding: SIZES.padding },
  sectionTitle: { fontSize: SIZES.large, fontWeight: 'bold', marginBottom: SIZES.padding },
  
  accountTypeCard: {
    flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 24, borderWidth: 1,
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8,
  },
  typeIconContainer: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  typeInfo: { flex: 1, marginRight: 16, alignItems: 'flex-end' },
  typeMainLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  typeSubLabel: { fontSize: 11 },
  syncIcon: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },

  row: {
    padding: SIZES.padding, borderRadius: SIZES.radius, borderWidth: 1,
    alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.base,
  },
  iconLabel: { alignItems: 'center' },
  label: { fontSize: SIZES.medium },
  typeToggle: { borderRadius: SIZES.radius, padding: 4, marginBottom: SIZES.padding },
  typeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: SIZES.radius - 4 },
  typeText: { fontWeight: '600', color: '#6B7280' },
  addInputRow: { alignItems: 'center', marginBottom: SIZES.padding },
  input: {
    flex: 1, height: 48, borderRadius: SIZES.radius, borderWidth: 1,
    paddingHorizontal: SIZES.padding, marginRight: 8, marginLeft: 8,
  },
  addBtn: { width: 48, height: 48, borderRadius: SIZES.radius, justifyContent: 'center', alignItems: 'center' },
  categoriesContainer: { marginTop: SIZES.base },
  catItem: { padding: SIZES.padding, borderRadius: SIZES.radius, borderWidth: 1, justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  catName: { fontSize: SIZES.font },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { width: '100%', borderRadius: 32, padding: 24, alignItems: 'center' },
  modalIconBg: { width: 80, height: 80, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  modalDesc: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 30 },
  modalActions: { width: '100%', gap: 12 },
  confirmBtn: { width: '100%', height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelBtn: { width: '100%', height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  cancelBtnText: { fontSize: 16, fontWeight: '600' },
});

export default SettingsScreen;
