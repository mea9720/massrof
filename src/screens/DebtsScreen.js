import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ScrollView, Alert, Modal, StatusBar, Platform,
  TouchableWithoutFeedback, Animated
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  Trash2, CheckCircle, Circle, Plus, User, CreditCard,
  Smartphone, Wallet, X, Check, ArrowDownLeft, ArrowUpRight,
  CheckCircle2, UserCheck, UserPlus, AlertTriangle, Trash
} from 'lucide-react-native';

const DebtsScreen = () => {
  const { 
    debts, addDebt, deleteDebt, toggleDebtStatus, settleDebt, 
    accounts, isDarkMode, customers 
  } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('owe_me');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '1');
  const [showCustomerList, setShowCustomerList] = useState(false);

  // Settlement State
  const [settleModalVisible, setSettleModalVisible] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [settleAccountId, setSettleAccountId] = useState(accounts[0]?.id || '1');
  const [settleAmount, setSettleAmount] = useState('');

  // Delete Confirmation State
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [debtToDelete, setDebtToDelete] = useState(null);

  // Success Notification Animation State
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(name.toLowerCase())
  );

  const triggerToast = (msg) => {
    setSuccessMsg(msg);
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

  const selectedAccount = accounts.find(a => a.id === accountId);
  const currency = selectedAccount?.currency || 'USD';

  const handleAddDebt = () => {
    if (!name || !amount) return;
    addDebt({
      name,
      amount: parseFloat(amount),
      type,
      currency,
      accountId,
    });
    setName('');
    setAmount('');
    setShowCustomerList(false);
    triggerToast('تم تسجيل الدين بنجاح! ✅');
  };

  const openSettleModal = (debt) => {
    if (debt.status === 'paid') return;
    setSelectedDebt(debt);
    setSettleAccountId(debt.accountId);
    setSettleAmount(debt.amount.toString());
    setSettleModalVisible(true);
  };

  const handleSettleDebt = () => {
    if (!selectedDebt || !settleAmount) return;
    const paid = parseFloat(settleAmount);
    if (isNaN(paid) || paid <= 0) return;

    settleDebt(selectedDebt.id, settleAccountId, paid);
    setSettleModalVisible(false);
    setSelectedDebt(null);
    triggerToast(`تم تسديد ${paid} من حساب ${selectedDebt.name} بنجاح! ✅`);
  };

  const confirmDelete = (debt) => {
    setDebtToDelete(debt);
    setDeleteModalVisible(true);
  };

  const handleDeleteFinal = () => {
    if (debtToDelete) {
      deleteDebt(debtToDelete.id);
      setDeleteModalVisible(false);
      setDebtToDelete(null);
      triggerToast('تم حذف القيد نهائياً 🗑️');
    }
  };

  const renderDebt = ({ item }) => {
    const account = accounts.find(a => a.id === item.accountId);
    const isOweMe = item.type === 'owe_me';
    const isPaid = item.status === 'paid';
    const isPartial = item.status === 'partially_paid';
    const initialAmount = item.initialAmount || item.amount;
    const paidAmount = initialAmount - item.amount;

    return (
      <View style={[styles.debtCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.debtHeader}>
          <View style={styles.statusToggle}>
            {isPaid ? (
              <View style={[styles.paidBadge, { backgroundColor: theme.successLight }]}>
                <Check size={14} color={theme.success} />
                <Text style={[styles.paidText, { color: theme.success }]}>تم التسديد</Text>
              </View>
            ) : isPartial ? (
              <View style={[styles.pendingBadge, { backgroundColor: '#EEF2FF' }]}>
                <Text style={[styles.pendingText, { color: '#4F46E5' }]}>مسدد جزئياً</Text>
              </View>
            ) : (
              <View style={[styles.pendingBadge, { backgroundColor: theme.warningLight }]}>
                <Text style={[styles.pendingText, { color: theme.warning }]}>قيد الانتظار</Text>
              </View>
            )}
          </View>

          <View style={styles.debtMainInfo}>
            <Text style={[styles.debtName, { color: theme.text, textDecorationLine: isPaid ? 'line-through' : 'none' }]}>
              {item.name}
            </Text>
            <View style={styles.accountRow}>
              {isPartial && (
                <Text style={{ fontSize: 10, color: theme.primary, marginRight: 8 }}>
                  (دفع {paidAmount.toLocaleString()})
                </Text>
              )}
              <Text style={[styles.accountLabel, { color: theme.textSecondary }]}>{account?.name || ''}</Text>
              <Wallet size={12} color={theme.textSecondary} style={{ marginLeft: 4 }} />
            </View>
          </View>

          <View style={[styles.typeIconBg, { backgroundColor: isOweMe ? theme.successLight : theme.dangerLight }]}>
            {isOweMe ? <ArrowUpRight size={20} color={theme.success} /> : <ArrowDownLeft size={20} color={theme.danger} />}
          </View>
        </View>

        <View style={[styles.debtFooter, { borderTopColor: theme.border }]}>
          <View style={styles.debtActions}>
            <TouchableOpacity onPress={() => confirmDelete(item)} style={styles.actionIcon}>
              <Trash2 size={18} color={theme.textSecondary} />
            </TouchableOpacity>
            {!isPaid && (
              <TouchableOpacity onPress={() => openSettleModal(item)} style={[styles.settleBtn, { backgroundColor: theme.primaryLight }]}>
                <Text style={[styles.settleBtnText, { color: theme.primary }]}>تسديد {isPartial ? 'المتبقي' : ''}</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.amountInfo}>
            <Text style={[styles.amountValue, { color: isPaid ? theme.textSecondary : (isOweMe ? theme.success : theme.danger) }]}>
              {item.currency === 'TRY' ? 'TL' : item.currency === 'SYP' ? 'LS' : '$'} {parseFloat(item.amount).toLocaleString()}
            </Text>
            <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>المبلغ المتبقي</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* ── Success Toast ── */}
      {showSuccess && (
        <Animated.View style={[styles.successToast, { backgroundColor: theme.success, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <CheckCircle2 size={24} color="#fff" />
          <View style={styles.toastTextContainer}>
            <Text style={styles.toastTitle}>{successMsg}</Text>
          </View>
        </Animated.View>
      )}

      {/* ── Add Debt Card ── */}
      <View style={[styles.addCard, { backgroundColor: theme.card, borderColor: theme.border, zIndex: 1000 }]}>
        <View style={styles.typeToggleRow}>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'owe_me' && { backgroundColor: theme.success, shadowColor: theme.success }]}
            onPress={() => setType('owe_me')}
          >
            <Text style={[styles.typeBtnText, type === 'owe_me' && { color: '#fff' }]}>لي دين (مدين)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'i_owe' && { backgroundColor: theme.danger, shadowColor: theme.danger }]}
            onPress={() => setType('i_owe')}
          >
            <Text style={[styles.typeBtnText, type === 'i_owe' && { color: '#fff' }]}>عليّ دين (دائن)</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputRow}>
          <View style={[styles.inputField, { flex: 2 }]}>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
              placeholder="اسم الشخص..."
              placeholderTextColor={theme.textSecondary}
              value={name}
              onChangeText={(v) => { setName(v); setShowCustomerList(true); }}
              onFocus={() => setShowCustomerList(true)}
            />
            
            {/* Customer Search Dropdown */}
            {showCustomerList && filteredCustomers.length > 0 && (
              <View style={[styles.customerDropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="always">
                  {filteredCustomers.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.customerItem, { borderBottomColor: theme.border }]}
                      onPress={() => {
                        setName(c.name);
                        setShowCustomerList(false);
                      }}
                    >
                      <User size={16} color={theme.textSecondary} />
                      <Text style={[styles.customerItemText, { color: theme.text }]}>{c.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          <View style={[styles.inputField, { flex: 1 }]}>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
              placeholder="المبلغ"
              placeholderTextColor={theme.textSecondary}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
          </View>

          <TouchableOpacity
            onPress={handleAddDebt}
            style={[styles.addBtn, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
          >
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.accountSelectionRow}>
          <Text style={[styles.accountSelectLabel, { color: theme.textSecondary }]}>الحساب المرتبط:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 8 }}>
            {accounts.map((acc) => (
              <TouchableOpacity
                key={acc.id}
                onPress={() => setAccountId(acc.id)}
                style={[
                  styles.accChip,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  accountId === acc.id && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
              >
                <Text style={[styles.accChipText, { color: theme.textSecondary }, accountId === acc.id && { color: '#fff' }]}>
                  {acc.name} ({acc.currency})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      <FlatList
        data={debts}
        keyExtractor={(item) => item.id}
        renderItem={renderDebt}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Trash2 size={60} color={theme.textSecondary} style={{ opacity: 0.2, marginBottom: 15 }} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>لا توجد ديون مسجلة حالياً</Text>
          </View>
        }
      />

      {/* ── Settlement Modal ── */}
      <Modal visible={settleModalVisible} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={() => setSettleModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalSheet, { backgroundColor: theme.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>تسديد جزء من الدين</Text>
                  <TouchableOpacity onPress={() => setSettleModalVisible(false)}>
                    <X size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.settleInfo}>
                  <Text style={[styles.settleLabel, { color: theme.textSecondary }]}>الشخص: {selectedDebt?.name}</Text>
                  <Text style={[styles.settleValue, { color: theme.text }]}>
                    المبلغ المتبقي: {selectedDebt?.amount} {selectedDebt?.currency}
                  </Text>
                </View>

                <View style={styles.modalInputGroup}>
                  <Text style={[styles.modalInputLabel, { color: theme.textSecondary }]}>المبلغ المدفوع حالياً:</Text>
                  <TextInput
                    style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                    placeholder="أدخل المبلغ..."
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    value={settleAmount}
                    onChangeText={setSettleAmount}
                    autoFocus
                  />
                </View>

                <View style={styles.modalInputGroup}>
                  <Text style={[styles.modalInputLabel, { color: theme.textSecondary }]}>الإيداع في حساب:</Text>
                  <View style={styles.accountChipsRow}>
                    {accounts.map((acc) => (
                      <TouchableOpacity
                        key={acc.id}
                        onPress={() => setSettleAccountId(acc.id)}
                        style={[
                          styles.accChip,
                          { backgroundColor: theme.background, borderColor: theme.border },
                          settleAccountId === acc.id && { backgroundColor: theme.primary, borderColor: theme.primary }
                        ]}
                      >
                        <Text style={[styles.accChipText, { color: theme.textSecondary }, settleAccountId === acc.id && { color: '#fff' }]}>
                          {acc.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <TouchableOpacity 
                  style={[styles.confirmSettleBtn, { backgroundColor: theme.success }]}
                  onPress={handleSettleDebt}
                >
                  <Check size={20} color="#fff" />
                  <Text style={styles.confirmSettleText}>تأكيد التسديد</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── Custom Delete Confirmation Modal ── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.customAlertOverlay}>
          <View style={[styles.customAlertBox, { backgroundColor: theme.card }]}>
            <View style={[styles.alertIconBg, { backgroundColor: '#FEE2E2' }]}>
              <AlertTriangle size={32} color="#EF4444" />
            </View>
            <Text style={[styles.alertTitle, { color: theme.text }]}>حذف الدين نهائياً؟</Text>
            <Text style={[styles.alertMessage, { color: theme.textSecondary }]}>
              أنت على وشك حذف دين "{debtToDelete?.name}" بقيمة {debtToDelete?.amount} {debtToDelete?.currency}. لا يمكن التراجع عن هذه العملية.
            </Text>
            
            <View style={styles.alertActions}>
              <TouchableOpacity 
                style={[styles.alertBtn, styles.cancelBtn, { borderColor: theme.border }]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={[styles.cancelBtnText, { color: theme.text }]}>إلغاء</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.alertBtn, styles.deleteBtnFinal]}
                onPress={handleDeleteFinal}
              >
                <Trash size={18} color="#fff" style={{ marginLeft: 6 }} />
                <Text style={styles.deleteBtnTextFinal}>حذف الآن</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContainer: { padding: SIZES.padding, paddingBottom: 100 },
  addCard: { margin: SIZES.padding, borderRadius: 24, padding: 18, borderWidth: 1, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  typeToggleRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 15 },
  typeBtn: { flex: 1, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6', elevation: 2 },
  typeBtnText: { fontWeight: 'bold', fontSize: 13, color: '#4B5563' },
  inputRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 15 },
  inputField: { position: 'relative' },
  input: { height: 50, borderRadius: 15, borderWidth: 1, paddingHorizontal: 15, fontSize: 14, textAlign: 'right' },
  addBtn: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  
  accountSelectionRow: { marginTop: 5 },
  accountSelectLabel: { fontSize: 12, marginBottom: 8, textAlign: 'right' },
  accChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, marginRight: 8 },
  accChipText: { fontSize: 11, fontWeight: '600' },

  customerDropdown: { position: 'absolute', top: 55, left: 0, right: 0, borderRadius: 12, borderWidth: 1, maxHeight: 150, zIndex: 2000, elevation: 10 },
  customerItem: { flexDirection: 'row-reverse', alignItems: 'center', padding: 12, borderBottomWidth: 1, gap: 10 },
  customerItemText: { fontSize: 14, fontWeight: '500' },

  debtCard: { borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1 },
  debtHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  statusToggle: { flexDirection: 'row-reverse', alignItems: 'center' },
  paidBadge: { flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, gap: 4 },
  paidText: { fontSize: 11, fontWeight: 'bold' },
  pendingBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  pendingText: { fontSize: 11, fontWeight: 'bold' },
  debtMainInfo: { flex: 1, alignItems: 'flex-end', marginRight: 15 },
  debtName: { fontSize: 16, fontWeight: 'bold' },
  accountRow: { flexDirection: 'row-reverse', alignItems: 'center', marginTop: 4 },
  accountLabel: { fontSize: 11 },
  typeIconBg: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  
  debtFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingTop: 15, borderTopWidth: 1 },
  debtActions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  actionIcon: { padding: 8 },
  settleBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12 },
  settleBtnText: { fontSize: 12, fontWeight: 'bold' },
  amountInfo: { alignItems: 'flex-start' },
  amountValue: { fontSize: 18, fontWeight: 'bold' },
  amountLabel: { fontSize: 10, marginTop: 2 },

  emptyContainer: { padding: 60, alignItems: 'center' },
  emptyText: { fontSize: 14, textAlign: 'center' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  settleInfo: { padding: 15, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.03)', marginBottom: 20 },
  settleLabel: { fontSize: 14, marginBottom: 5, textAlign: 'right' },
  settleValue: { fontSize: 16, fontWeight: 'bold', textAlign: 'right' },
  modalInputGroup: { marginBottom: 20 },
  modalInputLabel: { fontSize: 13, marginBottom: 10, textAlign: 'right' },
  modalInput: { height: 55, borderRadius: 15, borderWidth: 1, paddingHorizontal: 18, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  accountChipsRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  confirmSettleBtn: { height: 55, borderRadius: 18, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 10 },
  confirmSettleText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  successToast: { position: 'absolute', top: 50, left: 20, right: 20, height: 60, borderRadius: 15, flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 20, zIndex: 10000, elevation: 10 },
  toastTextContainer: { flex: 1, marginRight: 15 },
  toastTitle: { color: '#fff', fontSize: 14, fontWeight: 'bold', textAlign: 'right' },

  // Custom Alert Styles
  customAlertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  customAlertBox: { width: '85%', borderRadius: 28, padding: 24, alignItems: 'center', elevation: 20 },
  alertIconBg: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  alertTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  alertMessage: { fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 24 },
  alertActions: { flexDirection: 'row-reverse', gap: 12, width: '100%' },
  alertBtn: { flex: 1, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', flexDirection: 'row-reverse' },
  cancelBtn: { borderWidth: 1 },
  cancelBtnText: { fontSize: 15, fontWeight: '600' },
  deleteBtnFinal: { backgroundColor: '#EF4444' },
  deleteBtnTextFinal: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
});

export default DebtsScreen;
