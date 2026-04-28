import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, StatusBar, Modal, TouchableWithoutFeedback,
  KeyboardAvoidingView, Platform, Animated
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  Users, Search, Trash2, Phone, ChevronLeft,
  UserCheck, CreditCard, MessageCircle, Plus, X, UserPlus, Check,
  User, CheckCircle2
} from 'lucide-react-native';

const CustomersScreen = () => {
  const { customers, deleteCustomer, addCustomer, debts, isDarkMode } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  
  // Add Customer Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  // Success Notification Animation State
  const [showSuccess, setShowSuccess] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const getCustomerDebtStats = (customerName) => {
    const customerDebts = debts.filter(d => d.name === customerName && d.status === 'pending');
    const usd = customerDebts.filter(d => d.currency === 'USD').reduce((s, d) => s + d.amount, 0);
    const try_ = customerDebts.filter(d => d.currency === 'TRY').reduce((s, d) => s + d.amount, 0);
    return { usd, try_, count: customerDebts.length };
  };

  const handleAddCustomer = () => {
    if (!newCustomerName.trim()) {
      return;
    }
    addCustomer(newCustomerName.trim(), newCustomerPhone.trim());
    setModalVisible(false);
    
    // Trigger Success UI instead of Alert
    triggerSuccessToast();
    
    setNewCustomerName('');
    setNewCustomerPhone('');
  };

  const handleDelete = (id, name) => {
    Alert.alert(
      'حذف زبون',
      `هل أنت متأكد من حذف الزبون "${name}"؟ هذا لن يحذف ديونه المسجلة مسبقاً.`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: () => deleteCustomer(id) }
      ]
    );
  };

  const renderCustomer = ({ item }) => {
    const stats = getCustomerDebtStats(item.name);

    return (
      <View style={[styles.customerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={styles.deleteBtn}>
            <Trash2 size={18} color={theme.danger} />
          </TouchableOpacity>

          <View style={styles.customerInfo}>
            <Text style={[styles.customerName, { color: theme.text }]}>{item.name}</Text>
            <View style={styles.phoneRow}>
              <Text style={[styles.phoneText, { color: theme.textSecondary }]}>
                {item.phone || 'لا يوجد رقم هاتف'}
              </Text>
              <Phone size={12} color={theme.textSecondary} style={{ marginLeft: 4 }} />
            </View>
          </View>

          <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
            <UserCheck size={26} color={theme.primary} />
          </View>
        </View>

        <View style={[styles.debtBadgeContainer, { borderTopColor: theme.border }]}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>USD</Text>
              <Text style={[styles.statValue, { color: stats.usd > 0 ? theme.danger : theme.success }]}>
                ${stats.usd.toFixed(1)}
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>TRY</Text>
              <Text style={[styles.statValue, { color: stats.try_ > 0 ? theme.danger : theme.success }]}>
                TL {stats.try_.toFixed(0)}
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>SYP</Text>
              <Text style={[styles.statValue, { color: stats.syp > 0 ? theme.danger : theme.success }]}>
                LS {stats.syp.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.primaryLight }]}>
              <MessageCircle size={16} color={theme.primary} />
              <Text style={[styles.actionBtnText, { color: theme.primary }]}>مراسلة</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.successLight }]}>
              <CreditCard size={16} color={theme.success} />
              <Text style={[styles.actionBtnText, { color: theme.success }]}>كشف حساب</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* ── Success Toast (Native Feedback) ── */}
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
            <Text style={styles.toastTitle}>تمت الإضافة بنجاح!</Text>
            <Text style={styles.toastSub}>تم حفظ بيانات الزبون الجديد في النظام.</Text>
          </View>
        </Animated.View>
      )}

      {/* ── Header Area ── */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={[styles.addFab, { backgroundColor: theme.primary }]}
          onPress={() => setModalVisible(true)}
        >
          <Plus size={24} color="#fff" />
          <Text style={styles.addFabText}>إضافة زبون جديد</Text>
        </TouchableOpacity>
        
        <View style={[styles.searchWrapper, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="ابحث عن اسم الزبون..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Search size={20} color={theme.primary} />
        </View>
      </View>

      <FlatList
        data={filteredCustomers}
        keyExtractor={item => item.id}
        renderItem={renderCustomer}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (
          <View style={styles.listHeader}>
            <Text style={[styles.listHeaderTitle, { color: theme.text }]}>قائمة الزبائن ({filteredCustomers.length})</Text>
            <Text style={[styles.listHeaderSub, { color: theme.textSecondary }]}>إدارة بيانات الزبائن والديون المتعلقة بهم</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconBg, { backgroundColor: theme.card }]}>
              <Users size={64} color={theme.textSecondary} style={{ opacity: 0.3 }} />
            </View>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              {searchQuery ? 'لم يتم العثور على نتائج للبحث' : 'لا يوجد زبائن مسجلين حالياً'}
            </Text>
          </View>
        }
      />

      {/* ── Add Customer Modal ── */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView 
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={[styles.modalContent, { backgroundColor: theme.card }]}
              >
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <X size={24} color={theme.text} />
                  </TouchableOpacity>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>إضافة زبون جديد</Text>
                </View>

                <View style={styles.modalBody}>
                  <View style={styles.inputGroup}>
                    <View style={styles.labelRow}>
                      <UserPlus size={14} color={theme.primary} />
                      <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>اسم الزبون</Text>
                    </View>
                    <TextInput
                      style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                      placeholder="أدخل الاسم الكامل..."
                      placeholderTextColor={theme.textSecondary}
                      value={newCustomerName}
                      onChangeText={setNewCustomerName}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <View style={styles.labelRow}>
                      <Phone size={14} color={theme.primary} />
                      <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>رقم الهاتف (اختياري)</Text>
                    </View>
                    <TextInput
                      style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                      placeholder="05xx xxx xxxx"
                      placeholderTextColor={theme.textSecondary}
                      keyboardType="phone-pad"
                      value={newCustomerPhone}
                      onChangeText={setNewCustomerPhone}
                    />
                  </View>

                  <TouchableOpacity 
                    style={[styles.confirmBtn, { backgroundColor: theme.primary }]} 
                    onPress={handleAddCustomer}
                  >
                    <Check size={22} color="#fff" style={{ marginLeft: 8 }} />
                    <Text style={styles.confirmBtnText}>حفظ الزبون</Text>
                  </TouchableOpacity>
                </View>
              </KeyboardAvoidingView>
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
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    zIndex: 9999,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    elevation: 10,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowColor: '#000',
  },
  toastTextContainer: {
    marginRight: 12,
    flex: 1,
    alignItems: 'flex-end',
  },
  toastTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  toastSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    marginTop: 2,
  },

  // Header Area
  header: {
    paddingTop: 10,
  },
  addFab: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: SIZES.padding,
    height: 50,
    borderRadius: 14,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  addFabText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Search Bar
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center',
    margin: SIZES.padding, paddingHorizontal: 18,
    height: 54, borderRadius: 18, borderWidth: 1,
    elevation: 2, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8,
  },
  searchInput: { flex: 1, textAlign: 'right', fontSize: 16, marginRight: 12 },

  // List
  listContent: { paddingHorizontal: SIZES.padding, paddingBottom: 40 },
  listHeader: { marginBottom: 20, alignItems: 'flex-end' },
  listHeaderTitle: { fontSize: 18, fontWeight: 'bold' },
  listHeaderSub: { fontSize: 12, marginTop: 4 },

  // Customer Card
  customerCard: {
    borderRadius: 24, borderWidth: 1, marginBottom: 16, overflow: 'hidden',
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, justifyContent: 'space-between' },
  customerInfo: { flex: 1, alignItems: 'flex-end', marginRight: 16 },
  customerName: { fontSize: 17, fontWeight: 'bold' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  phoneText: { fontSize: 12 },
  avatar: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  deleteBtn: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },

  debtBadgeContainer: { padding: 16, borderTopWidth: 1 },
  statsRow: { flexDirection: 'row-reverse', justifyContent: 'space-around', marginBottom: 16 },
  statItem: { alignItems: 'center' },
  statLabel: { fontSize: 10, marginBottom: 4 },
  statValue: { fontSize: 15, fontWeight: 'bold' },
  statDivider: { width: 1, height: 30 },

  actionRow: { flexDirection: 'row-reverse', gap: 10 },
  actionBtn: {
    flex: 1, height: 40, borderRadius: 12,
    flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 6,
  },
  actionBtnText: { fontSize: 12, fontWeight: 'bold' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  modalBody: { gap: 20 },
  inputGroup: { gap: 8 },
  labelRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  inputLabel: { fontSize: 13, fontWeight: '600' },
  modalInput: { height: 54, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, textAlign: 'right', fontSize: 16 },
  confirmBtn: { height: 56, borderRadius: 18, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },

  // Empty State
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  emptyIconBg: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyText: { fontSize: 14, textAlign: 'center' },
});

export default CustomersScreen;
