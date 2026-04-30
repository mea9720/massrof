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
  X, Check, AlertCircle, UserCheck, UserX, CheckCircle2,
  ArrowDownLeft, History
} from 'lucide-react-native';

const RechargeScreen = () => {
  const {
    systemBalance, updateSystemBalance, addRecharge,
    deleteRecharge, rechargeTransactions,
    customers, addCustomer, addDebt, addTransaction,
    accounts, isDarkMode, debts
  } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Balance Edit / Borrow
  const [editingBalance, setEditingBalance] = useState(false);
  const [borrowingBalance, setBorrowingBalance] = useState(false);
  const [newBalance, setNewBalance] = useState('');
  const [borrowAmount, setBorrowAmount] = useState('');

  // New Recharge Form
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isTransient, setIsTransient] = useState(false);
  const [showCustomerList, setShowCustomerList] = useState(false);

  const [appName, setAppName] = useState('');
  const [costAmount, setCostAmount] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [paymentType, setPaymentType] = useState('cash');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '1');

  // Success Notification Animation State
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const profit = (parseFloat(salePrice) || 0) - (parseFloat(costAmount) || 0);

  const triggerToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 20, tension: 50, friction: 7, useNativeDriver: true })
    ]).start();

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: -100, duration: 400, useNativeDriver: true })
      ]).start(() => setToast(prev => ({ ...prev, visible: false })));
    }, 3500);
  };

  const handleUpdateBalance = () => {
    const val = parseFloat(newBalance);
    if (isNaN(val) || val < 0) return;
    updateSystemBalance(val);
    setEditingBalance(false);
    setNewBalance('');
    triggerToast('تم تحديث الرصيد بنجاح! 💰');
  };

  const handleBorrowBalance = () => {
    const amount = parseFloat(borrowAmount);
    if (isNaN(amount) || amount <= 0) return;

    // 1. Increase System Balance
    updateSystemBalance(systemBalance + amount);

    // 2. Create a debt (I owe)
    addDebt({
      name: 'مورد الرصيد (سستم)',
      amount: amount,
      type: 'i_owe',
      currency: 'TRY',
      note: `استلاف رصيد للسستم بقيمة ${amount} TL`,
      date: new Date().toISOString(),
    });

    setBorrowingBalance(false);
    setBorrowAmount('');
    triggerToast('تم استلاف الرصيد وتسجيل الدين بنجاح! 📋');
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

    if (cost > systemBalance) {
      Alert.alert(
        'عذراً، الرصيد غير كافٍ',
        `رصيد السستم المتاح هو ${systemBalance.toFixed(2)} TL، بينما العملية تتطلب ${cost.toFixed(2)} TL. يرجى شحن السستم أو استلاف رصيد أولاً.`,
        [{ text: 'حسناً' }]
      );
      return;
    }

    addRecharge({ customerName: finalName, appName, amount: cost, salePrice: sale, profit: sale - cost, paymentType, accountId, currency: 'TRY' });

    let customerSaved = true;
    if (!isTransient && !selectedCustomer && customerSearch.trim()) {
      customerSaved = addCustomer(customerSearch.trim());
    }

    if (!customerSaved) {
      triggerToast('الاسم موجود مسبقاً بالزبائن!', 'warning');
      return;
    }

    if (paymentType === 'cash') {
      addTransaction({ type: 'income', amount: sale, category: 'شحن رصيد وألعاب', note: `شحن ${appName} لـ ${finalName}`, currency: 'TRY', accountId, date: new Date().toISOString() });
    } else {
      addDebt({ name: finalName, amount: sale, type: 'owe_me', currency: 'TRY', accountId, note: `ثمن شحن ${appName}` });
    }

    triggerToast('تم تسجيل الشحن بنجاح! 🔋');
    setCustomerSearch(''); setSelectedCustomer(null); setIsTransient(false); setAppName(''); setCostAmount(''); setSalePrice(''); setPaymentType('cash');
  };

  const lowBalance = systemBalance < 500;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {toast.visible && (
        <Animated.View 
          style={[
            styles.successToast, 
            { 
              backgroundColor: toast.type === 'success' ? theme.success : '#F59E0B', 
              opacity: fadeAnim, 
              transform: [{ translateY: slideAnim }] 
            }
          ]}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={24} color="#fff" />
          ) : (
            <AlertCircle size={24} color="#fff" />
          )}
          <View style={styles.toastTextContainer}>
            <Text style={styles.toastTitle}>{toast.message}</Text>
          </View>
        </Animated.View>
      )}

      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        
        {/* ── System Balance Card ── */}
        <View style={[styles.balanceCard, { backgroundColor: lowBalance ? '#FEF3C7' : theme.primary }]}>
          <View style={styles.balanceHeader}>
            <View style={{ gap: 8 }}>
              <TouchableOpacity onPress={() => setEditingBalance(true)} style={styles.editBadge}>
                <Text style={styles.editBadgeText}>تعديل الرصيد</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setBorrowingBalance(true)} style={[styles.editBadge, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
                <Text style={styles.editBadgeText}>استلاف رصيد (دين)</Text>
              </TouchableOpacity>
            </View>
            
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.balanceCardLabel, { color: lowBalance ? '#92400E' : 'rgba(255,255,255,0.85)' }]}>رصيد السستم المتاح</Text>
              <View style={styles.balanceRow}>
                {lowBalance && <AlertCircle size={20} color="#D97706" style={{ marginLeft: 8 }} />}
                <Text style={[styles.balanceAmount, { color: lowBalance ? '#D97706' : '#fff' }]}>{systemBalance.toFixed(2)} TL</Text>
              </View>
              
              {/* Borrowed Debt Badge */}
              {(() => {
                const supplierDebt = debts
                  .filter(d => d.name === 'مورد الرصيد (سستم)' && d.status === 'pending')
                  .reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
                
                if (supplierDebt > 0) {
                  return (
                    <View style={styles.borrowedBadge}>
                      <Text style={styles.borrowedText}>-{supplierDebt.toLocaleString()} TL (مستلف)</Text>
                    </View>
                  );
                }
                return null;
              })()}

              {lowBalance && <Text style={{ color: '#D97706', fontSize: 12, marginTop: 4 }}>⚠️ الرصيد منخفض</Text>}
            </View>
            <Gamepad2 size={40} color={lowBalance ? '#D97706' : 'rgba(255,255,255,0.5)'} />
          </View>
          <View style={styles.balanceStats}>
            <View style={styles.statItem}><Text style={[styles.statNum, { color: lowBalance ? '#92400E' : '#fff' }]}>{rechargeTransactions.length}</Text><Text style={[styles.statLbl, { color: lowBalance ? '#B45309' : 'rgba(255,255,255,0.8)' }]}>عملية شحن</Text></View>
            <View style={[styles.statDivider, { backgroundColor: lowBalance ? '#FCD34D' : 'rgba(255,255,255,0.3)' }]} />
            <View style={styles.statItem}><Text style={[styles.statNum, { color: lowBalance ? '#92400E' : '#fff' }]}>{rechargeTransactions.reduce((s, r) => s + (r.profit || 0), 0).toFixed(1)} TL</Text><Text style={[styles.statLbl, { color: lowBalance ? '#B45309' : 'rgba(255,255,255,0.8)' }]}>إجمالي الربح</Text></View>
          </View>
        </View>

        {/* Edit Modal */}
        <Modal visible={editingBalance} transparent animationType="slide" onRequestClose={() => setEditingBalance(false)}>
          <TouchableWithoutFeedback onPress={() => setEditingBalance(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={[styles.modalSheet, { backgroundColor: theme.card }]}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>تحديث رصيد السستم</Text>
                  <View style={styles.balanceInputRow}>
                    <Text style={[styles.tryLabel, { color: theme.primary }]}>TL</Text>
                    <TextInput style={[styles.balanceInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} keyboardType="numeric" placeholder="0.00" placeholderTextColor={theme.textSecondary} value={newBalance} onChangeText={setNewBalance} autoFocus />
                  </View>
                  <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.primary }]} onPress={handleUpdateBalance}><Check size={20} color="#fff" /><Text style={styles.confirmBtnText}>تأكيد التحديث</Text></TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Borrow Modal */}
        <Modal visible={borrowingBalance} transparent animationType="slide" onRequestClose={() => setBorrowingBalance(false)}>
          <TouchableWithoutFeedback onPress={() => setBorrowingBalance(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={[styles.modalSheet, { backgroundColor: theme.card }]}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>استلاف رصيد (دين مالي)</Text>
                  <Text style={[styles.modalSub, { color: theme.textSecondary }]}>سيتم إضافة المبلغ للسستم وتسجيل دين عليك للمورد</Text>
                  <View style={styles.balanceInputRow}>
                    <Text style={[styles.tryLabel, { color: theme.danger }]}>TL</Text>
                    <TextInput style={[styles.balanceInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} keyboardType="numeric" placeholder="كم ستستلف؟" placeholderTextColor={theme.textSecondary} value={borrowAmount} onChangeText={setBorrowAmount} autoFocus />
                  </View>
                  <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.danger }]} onPress={handleBorrowBalance}><ArrowDownLeft size={20} color="#fff" /><Text style={styles.confirmBtnText}>تأكيد الاستلاف</Text></TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* ── New Recharge Form ── */}
        <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.formTitle, { color: theme.text }]}>🔋 شحن جديد</Text>
          <View style={[styles.field, { zIndex: 200 }]}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>الزبون</Text>
            {(selectedCustomer || isTransient) ? (
              <View style={[styles.selectedCustomer, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}>
                <TouchableOpacity onPress={() => { setSelectedCustomer(null); setIsTransient(false); setCustomerSearch(''); }}><X size={18} color={theme.primary} /></TouchableOpacity>
                <Text style={[styles.selectedCustomerName, { color: theme.primary }]}>{isTransient ? '👤 زبون عابر' : `✅ ${selectedCustomer?.name}`}</Text>
              </View>
            ) : (
              <View>
                <TextInput style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} placeholder="اكتب اسم الزبون..." placeholderTextColor={theme.textSecondary} value={customerSearch} onChangeText={t => { setCustomerSearch(t); setShowCustomerList(true); }} onFocus={() => setShowCustomerList(true)} />
                {showCustomerList && (
                  <View style={[styles.dropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <TouchableOpacity style={[styles.dropdownItem, { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }]} onPress={selectTransient}><UserX size={16} color={theme.textSecondary} /><Text style={{ color: theme.textSecondary }}>زبون عابر</Text></TouchableOpacity>
                    {filteredCustomers.map(c => (<TouchableOpacity key={c.id} style={[styles.dropdownItem, { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }]} onPress={() => selectCustomer(c)}><UserCheck size={16} color={theme.primary} /><Text style={{ color: theme.text }}>{c.name}</Text></TouchableOpacity>))}
                  </View>
                )}
              </View>
            )}
          </View>
          <View style={styles.field}><Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>التطبيق / اللعبة</Text><TextInput style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} placeholder="مثلاً: PUBG، Netflix..." placeholderTextColor={theme.textSecondary} value={appName} onChangeText={setAppName} /></View>
          <View style={styles.amountRow}>
            <View style={[styles.field, { flex: 1, marginLeft: 10 }]}><Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>التكلفة (TL)</Text><TextInput style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} keyboardType="numeric" placeholder="0.00" value={costAmount} onChangeText={setCostAmount} /></View>
            <View style={[styles.field, { flex: 1 }]}><Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>البيع (TL)</Text><TextInput style={[styles.fieldInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} keyboardType="numeric" placeholder="0.00" value={salePrice} onChangeText={setSalePrice} /></View>
          </View>
          {(costAmount || salePrice) ? (<View style={[styles.profitBadge, { backgroundColor: profit >= 0 ? '#10B98115' : '#EF444415' }]}><Text style={{ color: profit >= 0 ? '#10B981' : '#EF4444', fontWeight: 'bold' }}>الربح: {profit.toFixed(2)} TL</Text></View>) : null}
          <View style={styles.field}><Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>طريقة الاستلام</Text><View style={[styles.toggle, { backgroundColor: theme.background }]}><TouchableOpacity style={[styles.toggleBtn, paymentType === 'cash' && { backgroundColor: COLORS.light.success }]} onPress={() => setPaymentType('cash')}><Text style={{ color: paymentType === 'cash' ? '#fff' : theme.textSecondary }}>💵 كاش</Text></TouchableOpacity><TouchableOpacity style={[styles.toggleBtn, paymentType === 'debt' && { backgroundColor: COLORS.light.danger }]} onPress={() => setPaymentType('debt')}><Text style={{ color: paymentType === 'debt' ? '#fff' : theme.textSecondary }}>📋 دين</Text></TouchableOpacity></View></View>
          
          {/* ── Wallet Selection Grid (Show only for Cash) ── */}
          {paymentType === 'cash' && (
            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginBottom: 8 }]}>
                أين استلمت المبلغ الكاش؟
              </Text>
              <View style={styles.accountGrid}>
                {accounts.map(acc => {
                  const isSelected = accountId === acc.id;
                  let Icon = Wallet;
                  let iconColor = '#64748B';
                  
                  if (acc.name.includes('بنك')) { Icon = CreditCard; iconColor = '#3B82F6'; }
                  else if (acc.name.includes('شام')) { Icon = Smartphone; iconColor = '#8B5CF6'; }
                  else if (acc.currency === 'TRY') { iconColor = '#F59E0B'; }
                  else if (acc.currency === 'SYP') { iconColor = '#10B981'; }

                  return (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.accountSelectBtn, { backgroundColor: isSelected ? theme.primary : theme.background, borderColor: isSelected ? theme.primary : theme.border }]}
                      onPress={() => setAccountId(acc.id)}
                    >
                      <Icon size={18} color={isSelected ? '#fff' : iconColor} />
                      <View style={{ marginRight: 8, flex: 1 }}>
                        <Text style={[styles.accBtnName, { color: isSelected ? '#fff' : theme.text }]} numberOfLines={1}>{acc.name}</Text>
                        <Text style={[styles.accBtnCurr, { color: isSelected ? 'rgba(255,255,255,0.7)' : theme.textSecondary }]}>{acc.currency}</Text>
                      </View>
                      {isSelected && <Check size={12} color="#fff" />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.primary }]} onPress={handleSaveRecharge}><Plus size={20} color="#fff" /><Text style={styles.saveBtnText}>تسجيل الشحن</Text></TouchableOpacity>
        </View>

        {/* ── History ── */}
        <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border, marginBottom: 30 }]}>
          <Text style={[styles.formTitle, { color: theme.text }]}>📜 سجل الشحن</Text>
          {rechargeTransactions.length === 0 ? (<Text style={[styles.noData, { color: theme.textSecondary }]}>لا توجد عمليات</Text>) : 
            rechargeTransactions.map(r => (
              <View key={r.id} style={[styles.historyRow, { borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={() => Alert.alert('حذف', 'حذف؟', [{ text: 'إلغاء' }, { text: 'حذف', style: 'destructive', onPress: () => deleteRecharge(r.id) }])}><Trash2 size={16} color={COLORS.light.danger} /></TouchableOpacity>
                <View style={styles.historyDetails}><View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}><Text style={[styles.historyCustomer, { color: theme.text }]}>{r.customerName}</Text><Text style={{ color: '#10B981', fontWeight: 'bold' }}>+{(r.profit || 0).toFixed(2)} TL</Text></View><View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 3 }}><Text style={{ color: theme.textSecondary, fontSize: 12 }}>{r.appName}</Text><Text style={{ color: theme.textSecondary, fontSize: 12 }}>{r.amount} → {r.salePrice} • {r.paymentType === 'cash' ? '💵' : '📋'}</Text></View></View>
              </View>
            ))
          }
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  successToast: { position: 'absolute', top: 20, left: 20, right: 20, zIndex: 9999, flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 20, elevation: 10, shadowColor: '#000' },
  toastTextContainer: { marginRight: 12, flex: 1, alignItems: 'flex-end' },
  toastTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  balanceCard: { margin: SIZES.padding, borderRadius: 20, padding: 20, elevation: 4 },
  balanceHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start' },
  balanceCardLabel: { fontSize: 14, marginBottom: 6 },
  balanceRow: { flexDirection: 'row-reverse', alignItems: 'center' },
  balanceAmount: { fontSize: 32, fontWeight: 'bold' },
  editBadge: { backgroundColor: 'rgba(0,0,0,0.15)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  editBadgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  borrowedBadge: { backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 6 },
  borrowedText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  balanceStats: { flexDirection: 'row-reverse', marginTop: 20, justifyContent: 'center', gap: 30 },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold' },
  statLbl: { fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, height: 40 },
  formCard: { marginHorizontal: SIZES.padding, borderRadius: 18, padding: 18, borderWidth: 1, marginBottom: 16 },
  formTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'right', marginBottom: 18 },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, textAlign: 'right', marginBottom: 6 },
  fieldInput: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 15, textAlign: 'right' },
  selectedCustomer: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  selectedCustomerName: { fontSize: 16, fontWeight: '600', flex: 1, textAlign: 'right' },
  dropdown: { position: 'absolute', top: 52, left: 0, right: 0, borderRadius: 12, borderWidth: 1, zIndex: 200, maxHeight: 180, overflow: 'hidden' },
  dropdownItem: { padding: 13, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  amountRow: { flexDirection: 'row-reverse' },
  profitBadge: { borderRadius: 10, padding: 12, alignItems: 'center', marginBottom: 14 },
  toggle: { flexDirection: 'row-reverse', borderRadius: 12, padding: 4, height: 48 },
  toggleBtn: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  accountGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
  accountSelectBtn: {
    width: '48.5%', height: 50, borderRadius: 12, borderWidth: 1,
    flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 10,
  },
  accBtnName: { fontSize: 11, fontWeight: 'bold' },
  accBtnCurr: { fontSize: 9 },
  saveBtn: { height: 52, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 12 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, gap: 12 },
  historyDetails: { flex: 1 },
  historyCustomer: { fontSize: 15, fontWeight: '600' },
  noData: { textAlign: 'center', paddingVertical: 20, fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 36 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 6 },
  modalSub: { fontSize: 13, textAlign: 'right', marginBottom: 20 },
  balanceInputRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 20 },
  tryLabel: { fontSize: 20, fontWeight: 'bold' },
  balanceInput: { flex: 1, height: 56, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  confirmBtn: { height: 52, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default RechargeScreen;
