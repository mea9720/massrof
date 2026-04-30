import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Switch, TouchableOpacity,
  ScrollView, TextInput, Alert, Modal, TouchableWithoutFeedback,
  Animated, Platform
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import { 
  Moon, Sun, Globe, Smartphone, Bell, Shield, 
  ChevronLeft, LogOut, Info, Trash2, Layout,
  Briefcase, User, RefreshCw, X, Check, CheckCircle2,
  ArrowLeftRight, Wallet, Landmark, CloudDownload, Database, Plus
} from 'lucide-react-native';

const SettingsScreen = () => {
  const { 
    isDarkMode, toggleTheme, userType, setUserType,
    showRechargeSection, toggleRechargeSection,
    createBackup, restoreBackup, accounts, addAccount, deleteAccount,
    categories, addCategory, deleteCategory
  } = useFinance();

  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const [newCat, setNewCat] = useState('');
  const [catType, setCatType] = useState('expense');

  // Wallet State
  const [walletModalVisible, setWalletModalVisible] = useState(false);
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletCurrency, setNewWalletCurrency] = useState('USD');
  const [newWalletType, setNewWalletType] = useState('cash');

  // Custom Switch Modal State
  const [switchModalVisible, setSwitchModalVisible] = useState(false);
  
  // Success Toast Animation State
  const [showSuccess, setShowSuccess] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const triggerToast = (msg) => {
    setToastMsg(msg || 'تم التحديث بنجاح!');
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

  const handleAddWallet = () => {
    if (!newWalletName.trim()) return;
    addAccount(newWalletName.trim(), newWalletCurrency, newWalletType);
    setNewWalletName('');
    setWalletModalVisible(false);
    triggerToast('تمت إضافة المحفظة بنجاح! 💰');
  };

  const confirmDeleteAccount = (acc) => {
    Alert.alert(
      'حذف المحفظة',
      `هل أنت متأكد من حذف محفظة "${acc.name}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: () => {
          deleteAccount(acc.id);
          triggerToast('تم حذف المحفظة 🗑️');
        }}
      ]
    );
  };

  const getWalletIcon = (type) => {
    switch (type) {
      case 'bank': return Landmark;
      case 'digital': return Smartphone;
      default: return Wallet;
    }
  };

  const handleConfirmSwitch = () => {
    const nextType = userType === 'business' ? 'personal' : 'business';
    setUserType(nextType);
    setSwitchModalVisible(false);
    setTimeout(() => triggerToast('تم تبديل الوضع بنجاح!'), 500);
  };

  const handleAddCategory = () => {
    if (!newCat.trim()) return;
    addCategory(catType, newCat.trim());
    setNewCat('');
    triggerToast('تمت إضافة الفئة ✅');
  };

  const confirmDelete = (type, name) => {
    Alert.alert(
      'حذف الفئة',
      `هل أنت متأكد من حذف "${name}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: () => deleteCategory(type, name) }
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* ── Success Toast ── */}
      {showSuccess && (
        <Animated.View style={[styles.successToast, { backgroundColor: theme.success, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <CheckCircle2 size={24} color="#fff" />
          <View style={styles.toastTextContainer}>
            <Text style={styles.toastTitle}>{toastMsg}</Text>
          </View>
        </Animated.View>
      )}

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* UI Customization Section - Only for Business */}
        {userType === 'business' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>تخصيص واجهة التطبيق</Text>
            
            <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
              <View style={[styles.iconLabel, { flexDirection: 'row-reverse' }]}>
                <Layout size={20} color={theme.primary} />
                <View style={{marginRight: 12, alignItems: 'flex-end'}}>
                  <Text style={[styles.label, { color: theme.text }]}>تفعيل نظام "شحن الرصيد"</Text>
                  <Text style={{fontSize: 10, color: theme.textSecondary}}>تعطيله سيقوم بإظهار صفحة "الطلبات" بدلاً منه</Text>
                </View>
              </View>
              <Switch 
                value={showRechargeSection} 
                onValueChange={(val) => {
                  toggleRechargeSection(val);
                  triggerToast(val ? 'تم تفعيل نظام الرصيد ⚡' : 'تم تفعيل نظام الطلبات 📦');
                }} 
              />
            </View>
          </View>
        )}

        {/* Backup & Management Section - Redesigned Premium Look */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>إدارة البيانات والنسخ الاحتياطي</Text>
          <View style={styles.backupContainer}>
            <TouchableOpacity 
              style={[styles.backupCard, { backgroundColor: theme.card, borderColor: theme.border }]} 
              onPress={async () => {
                const success = await createBackup();
                if (success) triggerToast('تم إنشاء النسخة الاحتياطية بنجاح 💾');
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.backupIconWrapper, { backgroundColor: '#3B82F615' }]}>
                <CloudDownload size={26} color="#3B82F6" />
              </View>
              <View style={styles.backupTextContainer}>
                <Text style={[styles.backupLabel, { color: theme.text }]}>تصدير نسخة احتياطية</Text>
                <Text style={styles.backupSub}>حفظ ملف شامل لكل حساباتك وعملياتك</Text>
              </View>
              <View style={styles.chevronBg}>
                <ChevronLeft size={16} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.backupCard, { backgroundColor: theme.card, borderColor: theme.border, marginTop: 12 }]} 
              onPress={async () => {
                const success = await restoreBackup();
                if (success) triggerToast('تمت استعادة البيانات بنجاح ✅');
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.backupIconWrapper, { backgroundColor: '#F59E0B15' }]}>
                <Database size={26} color="#F59E0B" />
              </View>
              <View style={styles.backupTextContainer}>
                <Text style={[styles.backupLabel, { color: theme.text }]}>استعادة نسخة سابقة</Text>
                <Text style={styles.backupSub}>استيراد البيانات من ملف محفوظ مسبقاً</Text>
              </View>
              <View style={styles.chevronBg}>
                <ChevronLeft size={16} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Wallet Management Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TouchableOpacity onPress={() => setWalletModalVisible(true)} style={[styles.miniAddBtn, { backgroundColor: theme.primary }]}>
              <Plus size={18} color="#fff" />
            </TouchableOpacity>
            <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>إدارة المحافظ</Text>
          </View>

          <View style={styles.walletsList}>
            {accounts.map((acc) => {
              const Icon = getWalletIcon(acc.type);
              return (
                <View key={acc.id} style={[styles.walletItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <TouchableOpacity onPress={() => confirmDeleteAccount(acc)}>
                    <Trash2 size={18} color={COLORS.light.danger} />
                  </TouchableOpacity>
                  <View style={styles.walletInfo}>
                    <Text style={[styles.walletName, { color: theme.text }]}>{acc.name}</Text>
                    <Text style={[styles.walletMeta, { color: theme.textSecondary }]}>{acc.currency} • {acc.type === 'bank' ? 'حساب بنكي' : acc.type === 'digital' ? 'محفظة إلكترونية' : 'كاش'}</Text>
                  </View>
                  <View style={[styles.walletIconBg, { backgroundColor: theme.background }]}>
                    <Icon size={20} color={theme.primary} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Account Type Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>وضع استخدام التطبيق</Text>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.accountTypeCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setSwitchModalVisible(true)}
          >
            <View style={[styles.typeIconContainer, { backgroundColor: userType === 'business' ? theme.primary + '15' : COLORS.light.success + '15' }]}>
              {userType === 'business' ? <Briefcase size={26} color={theme.primary} /> : <User size={26} color={COLORS.light.success} />}
            </View>
            <View style={styles.typeInfo}>
              <Text style={[styles.typeMainLabel, { color: theme.text }]}>{userType === 'business' ? 'وضع المحل التجاري (كامل)' : 'وضع الاستخدام الشخصي (مبسط)'}</Text>
              <Text style={[styles.typeSubLabel, { color: theme.textSecondary }]}>اضغط للتبديل بين أوضاع العرض</Text>
            </View>
            <View style={[styles.syncIcon, { backgroundColor: theme.background }]}><RefreshCw size={16} color={theme.primary} /></View>
          </TouchableOpacity>
        </View>

        {/* Category Management */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>إدارة الفئات</Text>
          <View style={[styles.typeToggle, { backgroundColor: theme.card, flexDirection: 'row-reverse' }]}>
            <TouchableOpacity style={[styles.typeBtn, catType === 'expense' && { backgroundColor: theme.primary }]} onPress={() => setCatType('expense')}><Text style={[styles.typeText, catType === 'expense' && { color: '#fff' }]}>مصروف</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.typeBtn, catType === 'income' && { backgroundColor: theme.primary }]} onPress={() => setCatType('income')}><Text style={[styles.typeText, catType === 'income' && { color: '#fff' }]}>دخل</Text></TouchableOpacity>
          </View>
          <View style={[styles.addInputRow, { flexDirection: 'row-reverse' }]}>
            <TextInput style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border, textAlign: 'right' }]} placeholder="فئة جديدة..." placeholderTextColor={theme.textSecondary} value={newCat} onChangeText={setNewCat} />
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={handleAddCategory}><Plus size={24} color="#fff" /></TouchableOpacity>
          </View>
          <View style={styles.categoriesContainer}>
            {categories[catType].map((name) => (
              <View key={name} style={[styles.catItem, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
                <Text style={[styles.catName, { color: theme.text }]}>{name}</Text>
                <TouchableOpacity onPress={() => confirmDelete(catType, name)}><Trash2 size={18} color={COLORS.light.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, textAlign: 'right' }]}>المظهر</Text>
          <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row-reverse' }]}>
            <View style={[styles.iconLabel, { flexDirection: 'row-reverse' }]}>{isDarkMode ? <Moon size={20} color={theme.text} /> : <Sun size={20} color={theme.text} />}<Text style={[styles.label, { color: theme.text, marginRight: 12 }]}>الوضع الليلي</Text></View>
            <Switch value={isDarkMode} onValueChange={toggleTheme} />
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Add Wallet Modal ── */}
      <Modal visible={walletModalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setWalletModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>إضافة محفظة جديدة</Text>
                  <TouchableOpacity onPress={() => setWalletModalVisible(false)}><X size={24} color={theme.textSecondary} /></TouchableOpacity>
                </View>
                <View style={styles.modalBody}>
                  <Text style={[styles.modalInputLabel, { color: theme.textSecondary }]}>اسم المحفظة:</Text>
                  <TextInput style={[styles.modalInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} placeholder="مثال: خزنة المحل..." placeholderTextColor={theme.textSecondary} value={newWalletName} onChangeText={setNewWalletName} />
                  <Text style={[styles.modalInputLabel, { color: theme.textSecondary, marginTop: 15 }]}>العملة:</Text>
                  <View style={styles.currencyToggle}>
                    {['USD', 'TRY', 'SYP'].map(curr => (
                      <TouchableOpacity key={curr} style={[styles.currBtn, newWalletCurrency === curr && { backgroundColor: theme.primary }]} onPress={() => setNewWalletCurrency(curr)}><Text style={[styles.currBtnText, newWalletCurrency === curr && { color: '#fff' }]}>{curr}</Text></TouchableOpacity>
                    ))}
                  </View>
                  <Text style={[styles.modalInputLabel, { color: theme.textSecondary, marginTop: 15 }]}>نوع المحفظة:</Text>
                  <View style={styles.typeGrid}>
                    <TypeOption label="كاش" type="cash" Icon={Wallet} current={newWalletType} set={setNewWalletType} theme={theme} />
                    <TypeOption label="بنك" type="bank" Icon={Landmark} current={newWalletType} set={setNewWalletType} theme={theme} />
                    <TypeOption label="إلكترونية" type="digital" Icon={Smartphone} current={newWalletType} set={setNewWalletType} theme={theme} />
                  </View>
                </View>
                <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.primary, marginTop: 20 }]} onPress={handleAddWallet}><Plus size={20} color="#fff" /><Text style={styles.confirmBtnText}>إنشاء المحفظة</Text></TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── Custom Switch Confirmation Modal ── */}
      <Modal visible={switchModalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setSwitchModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                <View style={[styles.modalIconBg, { backgroundColor: theme.primaryLight }]}><ArrowLeftRight size={36} color={theme.primary} /></View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>تبديل وضع الاستخدام</Text>
                <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>أنت الآن في وضع <Text style={{fontWeight:'bold', color: theme.primary}}>{userType === 'business' ? 'المحل التجاري' : 'الاستخدام الشخصي'}</Text>.{"\n"}هل تريد الانتقال إلى الوضع الآخر؟</Text>
                <View style={styles.modalActions}>
                  <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.primary }]} onPress={handleConfirmSwitch}><Text style={styles.confirmBtnText}>تأكيد التبديل</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.cancelBtn, { borderColor: theme.border }]} onPress={() => setSwitchModalVisible(false)}><Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>إلغاء</Text></TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const TypeOption = ({ label, type, Icon, current, set, theme }) => (
  <TouchableOpacity style={[styles.typeOption, current === type && { borderColor: theme.primary, backgroundColor: theme.primary + '10' }]} onPress={() => set(type)}><Icon size={24} color={current === type ? theme.primary : theme.textSecondary} /><Text style={[styles.typeOptionLabel, { color: current === type ? theme.primary : theme.textSecondary }]}>{label}</Text></TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  successToast: { position: 'absolute', top: 20, left: 20, right: 20, zIndex: 9999, flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 20, elevation: 10 },
  toastTextContainer: { flex: 1, alignItems: 'center' },
  toastTitle: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  section: { padding: SIZES.padding },
  sectionHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: SIZES.large, fontWeight: 'bold' },
  miniAddBtn: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  walletsList: { gap: 10 },
  walletItem: { flexDirection: 'row-reverse', alignItems: 'center', padding: 15, borderRadius: 20, borderWidth: 1 },
  walletIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginLeft: 15 },
  walletInfo: { flex: 1, alignItems: 'flex-end' },
  walletName: { fontSize: 15, fontWeight: 'bold' },
  walletMeta: { fontSize: 11, marginTop: 2 },
  accountTypeCard: { flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 24, borderWidth: 1 },
  typeIconContainer: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  typeInfo: { flex: 1, marginRight: 16, alignItems: 'flex-end' },
  typeMainLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  typeSubLabel: { fontSize: 11 },
  syncIcon: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  row: { padding: SIZES.padding, borderRadius: SIZES.radius, borderWidth: 1, alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.base },
  iconLabel: { alignItems: 'center' },
  label: { fontSize: SIZES.medium },
  typeToggle: { borderRadius: SIZES.radius, padding: 4, marginBottom: SIZES.padding },
  typeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: SIZES.radius - 4 },
  typeText: { fontWeight: '600', color: '#6B7280' },
  addInputRow: { alignItems: 'center', marginBottom: SIZES.padding },
  input: { flex: 1, height: 48, borderRadius: SIZES.radius, borderWidth: 1, paddingHorizontal: SIZES.padding, marginHorizontal: 8 },
  addBtn: { width: 48, height: 48, borderRadius: SIZES.radius, justifyContent: 'center', alignItems: 'center' },
  catItem: { padding: SIZES.padding, borderRadius: SIZES.radius, borderWidth: 1, justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  catName: { fontSize: SIZES.font },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { width: '100%', borderRadius: 32, padding: 24, alignItems: 'center' },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  modalBody: { width: '100%' },
  modalInputLabel: { fontSize: 13, textAlign: 'right', marginBottom: 8 },
  modalInput: { height: 50, borderRadius: 15, borderWidth: 1, paddingHorizontal: 15, textAlign: 'right' },
  currencyToggle: { flexDirection: 'row-reverse', gap: 8 },
  currBtn: { flex: 1, height: 40, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.05)', justifyContent: 'center', alignItems: 'center' },
  currBtnText: { fontWeight: 'bold', fontSize: 13, color: '#666' },
  typeGrid: { flexDirection: 'row-reverse', gap: 10 },
  typeOption: { flex: 1, padding: 12, borderRadius: 15, borderWidth: 1, alignItems: 'center', gap: 5, borderColor: 'transparent', backgroundColor: 'rgba(0,0,0,0.03)' },
  typeOptionLabel: { fontSize: 11, fontWeight: 'bold' },
  modalIconBg: { width: 80, height: 80, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  modalDesc: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 30 },
  modalActions: { width: '100%', gap: 12 },
  confirmBtn: { width: '100%', height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', flexDirection: 'row-reverse', gap: 10 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelBtn: { width: '100%', height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  cancelBtnText: { fontSize: 16, fontWeight: '600' },
  logoutText: { fontSize: 16, fontWeight: 'bold' },

  // Backup Section Styles
  backupContainer: { marginTop: 8 },
  backupCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  backupIconWrapper: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
  },
  backupTextContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  backupLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  backupSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  chevronBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SettingsScreen;
