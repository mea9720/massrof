import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, Modal, TouchableWithoutFeedback, Animated,
  StatusBar
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  Gamepad2, Smartphone, Wallet, CreditCard, Plus, Trash2,
  X, Check, AlertCircle, UserCheck, UserX, CheckCircle2
} from 'lucide-react-native';

const RechargeScreen = () => {
  const {
    systemBalance, updateSystemBalance, addRecharge,
    deleteRecharge, rechargeTransactions,
    customers, addCustomer, addDebt, addTransaction,
    accounts, isDarkMode
  } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Balance Edit
  const [editingBalance, setEditingBalance] = useState(false);
  const [newBalance, setNewBalance] = useState('');

  // New Recharge Form
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null); // null = transient
  const [isTransient, setIsTransient] = useState(false); // one-time customer not saved
  const [showCustomerList, setShowCustomerList] = useState(false);

  const [appName, setAppName] = useState('');
  const [costAmount, setCostAmount] = useState('');   // cost from system (TL)
  const [salePrice, setSalePrice] = useState('');    // sale price (TL)
  const [paymentType, setPaymentType] = useState('cash');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '1');

  // Success Notification Animation State
  const [showSuccess, setShowSuccess] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const profit = (parseFloat(salePrice) || 0) - (parseFloat(costAmount) || 0);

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
    }, 3500);
  };

  const handleUpdateBalance = () => {
    const val = parseFloat(newBalance);
    if (isNaN(val) || val < 0) return;
    updateSystemBalance(val);
    setEditingBalance(false);
    setNewBalance('');
  };

  const selectCustomer = (c) => {
    setSelectedCustomer(c);
    setCustomerSearch(c.name);
    setIsTransient(false);
    setShowCustomerList(false);
  };

  const selectTransient = () => {
    setIsTransient(true);
    setSelectedCustomer(null);
    setShowCustomerList(false);
  };

  const handleSaveRecharge = () => {
    const finalName = isTransient ? 'زبون عابر' : (selectedCustomer?.name || customerSearch.trim());

    if (!finalName || !appName || !costAmount || !salePrice) {
      Alert.alert('تنبيه', 'يرجى ملء جميع الحقول');
      return;
    }

    const cost = parseFloat(costAmount);
    const sale = parseFloat(salePrice);

    // Save recharge log
    addRecharge({
      customerName: finalName,
      appName,
      amount: cost,
      salePrice: sale,
      profit: sale - cost,
      paymentType,
      accountId,
      currency: 'TRY',
    });

    // If real customer and new — save them
    if (!isTransient && !selectedCustomer && customerSearch.trim()) {
      addCustomer(customerSearch.trim());
    }

    // Financial entry for sale
    if (paymentType === 'cash') {
      addTransaction({
        type: 'income',
        amount: sale,
        category: 'شحن رصيد وألعاب',
        note: `شحن ${appName} لـ ${finalName}`,
        currency: 'TRY',
        accountId,
        date: new Date().toISOString(),
      });
    } else {
      addDebt({
        name: finalName,
        amount: sale,
        type: 'owe_me',
        currency: 'TRY',
        accountId,
        note: `ثمن شحن ${appName}`,
      });
    }

    // Trigger Success UI instead of Alert
    triggerSuccessToast();

    // Reset Form
    setCustomerSearch('');
    setSelectedCustomer(null);
    setIsTransient(false);
    setAppName('');
    setCostAmount('');
    setSalePrice('');
    setPaymentType('cash');
  };

  const lowBalance = systemBalance < 500;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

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
            <Text style={styles.toastTitle}>تم تسجيل الشحن بنجاح! 🔋</Text>
            <Text style={styles.toastSub}>تم خصم التكلفة من السستم وإضافة الربح للسجل.</Text>
          </View>
        </Animated.View>
      )}

      <ScrollView
        style={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* ── System Balance Card ── */}
        <View style={[styles.balanceCard, { backgroundColor: lowBalance ? '#FEF3C7' : theme.primary }]}>
          <View style={styles.balanceHeader}>
            <TouchableOpacity onPress={() => setEditingBalance(true)} style={styles.editBadge}>
              <Text style={styles.editBadgeText}>تعديل الرصيد</Text>
            </TouchableOpacity>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.balanceCardLabel, { color: lowBalance ? '#92400E' : 'rgba(255,255,255,0.85)' }]}>
                رصيد السستم المتاح
              </Text>
              <View style={styles.balanceRow}>
                {lowBalance && <AlertCircle size={20} color="#D97706" style={{ marginLeft: 8 }} />}
                <Text style={[styles.balanceAmount, { color: lowBalance ? '#D97706' : '#fff' }]}>
                  {systemBalance.toFixed(2)} TL
                </Text>
              </View>
              {lowBalance && (
                <Text style={{ color: '#D97706', fontSize: 12, marginTop: 4 }}>⚠️ الرصيد منخفض</Text>
              )}
            </View>
            <Gamepad2 size={40} color={lowBalance ? '#D97706' : 'rgba(255,255,255,0.5)'} />
          </View>
          <View style={styles.balanceStats}>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: lowBalance ? '#92400E' : '#fff' }]}>
                {rechargeTransactions.length}
              </Text>
              <Text style={[styles.statLbl, { color: lowBalance ? '#B45309' : 'rgba(255,255,255,0.8)' }]}>عملية شحن</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: lowBalance ? '#FCD34D' : 'rgba(255,255,255,0.3)' }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: lowBalance ? '#92400E' : '#fff' }]}>
                {rechargeTransactions.reduce((s, r) => s + (r.profit || 0), 0).toFixed(1)} TL
              </Text>
              <Text style={[styles.statLbl, { color: lowBalance ? '#B45309' : 'rgba(255,255,255,0.8)' }]}>إجمالي الربح</Text>
            </View>
          </View>
        </View>

        {/* Balance Edit Modal */}
        <Modal visible={editingBalance} transparent animationType="slide" onRequestClose={() => setEditingBalance(false)}>
          <TouchableWithoutFeedback onPress={() => setEditingBalance(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={[styles.modalSheet, { backgroundColor: theme.card }]}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>تحديث رصيد السستم</Text>
                  <Text style={[styles.modalSub, { color: theme.textSecondary }]}>أدخل الرصيد الجديد بالليرة التركية</Text>
                  <View style={styles.balanceInputRow}>
                    <Text style={[styles.tryLabel, { color: theme.primary }]}>TL</Text>
                    <TextInput
                      style={[styles.balanceInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
                      keyboardType="numeric" placeholder="0.00"
                      placeholderTextColor={theme.textSecondary}
                      value={newBalance} onChangeText={setNewBalance} autoFocus
                    />
                  </View>
                  <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.primary }]} onPress={handleUpdateBalance}>
                    <Check size={20} color="#fff" />
                    <Text style={styles.confirmBtnText}>تأكيد</Text>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* ── New Recharge Form ── */}
        <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.formTitle, { color: theme.text }]}>🔋 شحن جديد</Text>

          {/* ── Customer Field ── */}
          <View style={[styles.field, { zIndex: 200 }]}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>الزبون</Text>

            {/* Selected badge */}
            {(selectedCustomer || isTransient) ? (
              <View style={[styles.selectedCustomer, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}>
                <TouchableOpacity onPress={() => { setSelectedCustomer(null); setIsTransient(false); setCustomerSearch(''); }}>
                  <X size={18} color={theme.primary} />
                </TouchableOpacity>
                <Text style={[styles.selectedCustomerName, { color: theme.primary }]}>
                  {isTransient ? '👤 زبون عابر' : `✅ ${selectedCustomer?.name}`}
                </Text>
              </View>
            ) : (
              <View>
                <TextInput
                  style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
                  placeholder="اكتب اسم الزبون للبحث..."
                  placeholderTextColor={theme.textSecondary}
                  value={customerSearch}
                  onChangeText={t => { setCustomerSearch(t); setShowCustomerList(true); }}
                  onFocus={() => setShowCustomerList(true)}
                />

                {showCustomerList && (
                  <View style={[styles.dropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <TouchableOpacity style={[styles.dropdownItem, { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }]} onPress={selectTransient}>
                      <UserX size={16} color={theme.textSecondary} />
                      <Text style={{ color: theme.textSecondary, fontStyle: 'italic' }}>زبون عابر (بدون تسجيل)</Text>
                    </TouchableOpacity>

                    {filteredCustomers.map(c => (
                      <TouchableOpacity key={c.id} style={[styles.dropdownItem, { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }]} onPress={() => selectCustomer(c)}>
                        <UserCheck size={16} color={theme.primary} />
                        <Text style={{ color: theme.text }}>{c.name}</Text>
                      </TouchableOpacity>
                    ))}

                    {customerSearch.trim().length > 0 && !filteredCustomers.find(c => c.name === customerSearch.trim()) && (
                      <TouchableOpacity style={[styles.dropdownItem, { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }]} onPress={() => {
                        setSelectedCustomer({ name: customerSearch.trim(), id: 'temp' });
                        setIsTransient(false);
                        setShowCustomerList(false);
                      }}>
                        <Plus size={16} color={COLORS.light.success} />
                        <Text style={{ color: COLORS.light.success }}>إضافة "{customerSearch}" كزبون جديد</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            )}
          </View>

          {/* ── App/Game - Manual Input ── */}
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>التطبيق / اللعبة</Text>
            <TextInput
              style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
              placeholder="مثلاً: PUBG، Free Fire، Netflix..."
              placeholderTextColor={theme.textSecondary}
              value={appName}
              onChangeText={setAppName}
            />
          </View>

          {/* ── Cost & Sale Price (both TRY) ── */}
          <View style={styles.amountRow}>
            <View style={[styles.field, { flex: 1, marginLeft: 10 }]}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>التكلفة (TL)</Text>
              <TextInput
                style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
                keyboardType="numeric" placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                value={costAmount} onChangeText={setCostAmount}
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>سعر البيع (TL)</Text>
              <TextInput
                style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
                keyboardType="numeric" placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                value={salePrice} onChangeText={setSalePrice}
              />
            </View>
          </View>

          {/* Profit Preview */}
          {(costAmount || salePrice) ? (
            <View style={[styles.profitBadge, { backgroundColor: profit >= 0 ? '#10B98115' : '#EF444415' }]}>
              <Text style={{ color: profit >= 0 ? '#10B981' : '#EF4444', fontWeight: 'bold', fontSize: 15 }}>
                الربح: {profit.toFixed(2)} TL
              </Text>
            </View>
          ) : null}

          {/* ── Payment Type ── */}
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>طريقة الاستلام</Text>
            <View style={[styles.toggle, { backgroundColor: theme.background }]}>
              <TouchableOpacity
                style={[styles.toggleBtn, paymentType === 'cash' && { backgroundColor: COLORS.light.success }]}
                onPress={() => setPaymentType('cash')}
              >
                <Text style={{ color: paymentType === 'cash' ? '#fff' : theme.textSecondary, fontWeight: '600' }}>💵 كاش</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, paymentType === 'debt' && { backgroundColor: COLORS.light.danger }]}
                onPress={() => setPaymentType('debt')}
              >
                <Text style={{ color: paymentType === 'debt' ? '#fff' : theme.textSecondary, fontWeight: '600' }}>📋 دين</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Account ── */}
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>المحفظة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 10 }}>
              {accounts.map(acc => {
                const isSelected = accountId === acc.id;
                let Icon = Wallet;
                if (acc.name.includes('بنك')) Icon = CreditCard;
                if (acc.name.includes('شام')) Icon = Smartphone;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.accCard, { backgroundColor: isSelected ? theme.primary : theme.background, borderColor: theme.border }]}
                    onPress={() => setAccountId(acc.id)}
                  >
                    <Icon size={18} color={isSelected ? '#fff' : theme.textSecondary} />
                    <Text style={{ color: isSelected ? '#fff' : theme.text, fontSize: 10, marginTop: 4, fontWeight: '600', textAlign: 'center' }}>
                      {acc.name}
                    </Text>
                    <Text style={{ color: isSelected ? 'rgba(255,255,255,0.7)' : theme.textSecondary, fontSize: 9 }}>{acc.currency}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.primary }]} onPress={handleSaveRecharge}>
            <Plus size={20} color="#fff" />
            <Text style={styles.saveBtnText}>تسجيل الشحن</Text>
          </TouchableOpacity>
        </View>

        {/* ── Recharge History ── */}
        <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border, marginBottom: 30 }]}>
          <Text style={[styles.formTitle, { color: theme.text }]}>📜 سجل الشحن</Text>
          {rechargeTransactions.length === 0 ? (
            <Text style={[styles.noData, { color: theme.textSecondary }]}>لا توجد عمليات شحن بعد</Text>
          ) : (
            rechargeTransactions.map(r => (
              <View key={r.id} style={[styles.historyRow, { borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={() =>
                  Alert.alert('حذف', 'حذف هذه العملية؟', [
                    { text: 'إلغاء' },
                    { text: 'حذف', style: 'destructive', onPress: () => deleteRecharge(r.id) }
                  ])
                }>
                  <Trash2 size={16} color={COLORS.light.danger} />
                </TouchableOpacity>
                <View style={styles.historyDetails}>
                  <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                    <Text style={[styles.historyCustomer, { color: theme.text }]}>{r.customerName}</Text>
                    <Text style={{ color: '#10B981', fontWeight: 'bold' }}>
                      +{(r.profit || 0).toFixed(2)} TL
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 3 }}>
                    <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{r.appName}</Text>
                    <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
                      {r.amount} TL ← {r.salePrice} TL  •  {r.paymentType === 'cash' ? '💵 كاش' : '📋 دين'}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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

  balanceCard: {
    margin: SIZES.padding, borderRadius: 20, padding: 20,
    elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15, shadowRadius: 8,
  },
  balanceHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start' },
  balanceCardLabel: { fontSize: 14, marginBottom: 6 },
  balanceRow: { flexDirection: 'row-reverse', alignItems: 'center' },
  balanceAmount: { fontSize: 32, fontWeight: 'bold' },
  editBadge: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  editBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  balanceStats: { flexDirection: 'row-reverse', marginTop: 20, justifyContent: 'center', gap: 30 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold' },
  statLbl: { fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, height: 40 },
  formCard: {
    marginHorizontal: SIZES.padding, borderRadius: 18, padding: 18,
    borderWidth: 1, marginBottom: 16,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  formTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'right', marginBottom: 18 },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, textAlign: 'right', marginBottom: 6, fontWeight: '500' },
  fieldInput: {
    height: 48, borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, fontSize: 15, textAlign: 'right',
  },
  selectedCustomer: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 10,
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
  },
  selectedCustomerName: { fontSize: 16, fontWeight: '600', flex: 1, textAlign: 'right' },
  dropdown: {
    position: 'absolute', top: 52, left: 0, right: 0,
    borderRadius: 12, borderWidth: 1, zIndex: 200, maxHeight: 180, overflow: 'hidden',
  },
  dropdownItem: {
    padding: 13, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  amountRow: { flexDirection: 'row-reverse' },
  profitBadge: {
    borderRadius: 10, padding: 12, alignItems: 'center', marginBottom: 14,
  },
  toggle: { flexDirection: 'row-reverse', borderRadius: 12, padding: 4, height: 48 },
  toggleBtn: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  accCard: {
    width: 78, height: 74, borderRadius: 12, borderWidth: 1,
    justifyContent: 'center', alignItems: 'center', padding: 6,
  },
  saveBtn: {
    height: 52, borderRadius: 14, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 1, gap: 12,
  },
  historyDetails: { flex: 1 },
  historyCustomer: { fontSize: 15, fontWeight: '600' },
  noData: { textAlign: 'center', paddingVertical: 20, fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 36,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 6 },
  modalSub: { fontSize: 13, textAlign: 'right', marginBottom: 20 },
  balanceInputRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 20 },
  tryLabel: { fontSize: 20, fontWeight: 'bold' },
  balanceInput: {
    flex: 1, height: 56, borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 16, fontSize: 24, fontWeight: 'bold', textAlign: 'center',
  },
  confirmBtn: {
    height: 52, borderRadius: 14, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default RechargeScreen;
