import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ScrollView, Alert, Modal, StatusBar, Platform,
  TouchableWithoutFeedback
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  Trash2, CheckCircle, Circle, Plus, User, CreditCard,
  Smartphone, Wallet, X, Check, ArrowDownLeft, ArrowUpRight
} from 'lucide-react-native';

const DebtsScreen = () => {
  const { debts, addDebt, deleteDebt, toggleDebtStatus, settleDebt, accounts, isDarkMode } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('owe_me'); // 'i_owe' or 'owe_me'
  const [accountId, setAccountId] = useState(accounts[0]?.id || '1');

  // Settlement State
  const [settleModalVisible, setSettleModalVisible] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [settleAccountId, setSettleAccountId] = useState(accounts[0]?.id || '1');
  const [settleAmount, setSettleAmount] = useState('');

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
    Alert.alert('نجاح ✅', 'تم تسجيل الدين بنجاح');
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
    Alert.alert('تمت العملية ✅', `تم تسديد ${paid} من حساب ${selectedDebt.name}`);
  };

  const renderDebt = ({ item }) => {
    const account = accounts.find(a => a.id === item.accountId);
    const isOweMe = item.type === 'owe_me';
    const isPaid = item.status === 'paid';

    return (
      <View style={[styles.debtCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.debtHeader}>
          <TouchableOpacity onPress={() => toggleDebtStatus(item.id)} style={styles.statusToggle}>
            {isPaid ?
              <View style={[styles.paidBadge, { backgroundColor: theme.successLight }]}>
                <Check size={14} color={theme.success} />
                <Text style={[styles.paidText, { color: theme.success }]}>تم التسديد</Text>
              </View> :
              <View style={[styles.pendingBadge, { backgroundColor: theme.warningLight }]}>
                <Text style={[styles.pendingText, { color: theme.warning }]}>قيد الانتظار</Text>
              </View>
            }
          </TouchableOpacity>

          <View style={styles.debtMainInfo}>
            <Text style={[styles.debtName, { color: theme.text, textDecorationLine: isPaid ? 'line-through' : 'none' }]}>
              {item.name}
            </Text>
            <View style={styles.accountRow}>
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
            <TouchableOpacity onPress={() => deleteDebt(item.id)} style={styles.actionIcon}>
              <Trash2 size={18} color={theme.textSecondary} />
            </TouchableOpacity>
            {!isPaid && (
              <TouchableOpacity onPress={() => openSettleModal(item)} style={[styles.settleBtn, { backgroundColor: theme.primaryLight }]}>
                <Text style={[styles.settleBtnText, { color: theme.primary }]}>تسديد جزئي/كلي</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.amountInfo}>
            <Text style={[styles.amountValue, { color: isPaid ? theme.textSecondary : (isOweMe ? theme.success : theme.danger) }]}>
              {item.currency === 'TRY' ? 'TL' : '$'} {parseFloat(item.amount).toFixed(2)}
            </Text>
            <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>المبلغ الإجمالي</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* ── Add Debt Card ── */}
      <View style={[styles.addCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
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
              onChangeText={setName}
            />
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
          <TouchableOpacity style={[styles.plusBtn, { backgroundColor: theme.primary }]} onPress={handleAddDebt}>
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 10, marginTop: 16 }}>
          {accounts.map((acc) => {
            const isSelected = accountId === acc.id;
            let Icon = Wallet;
            if (acc.name.includes('بنك')) Icon = CreditCard;
            if (acc.name.includes('شام')) Icon = Smartphone;

            return (
              <TouchableOpacity
                key={acc.id}
                style={[
                  styles.miniAccCard,
                  { backgroundColor: isSelected ? theme.primary : theme.background, borderColor: theme.border }
                ]}
                onPress={() => setAccountId(acc.id)}
              >
                <Icon size={14} color={isSelected ? '#fff' : theme.primary} />
                <Text style={[styles.miniAccName, { color: isSelected ? '#fff' : theme.text }]} numberOfLines={1}>{acc.name}</Text>
                <Text style={[styles.miniAccCurr, { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.textSecondary }]}>{acc.currency}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={debts}
        keyExtractor={item => item.id}
        renderItem={renderDebt}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (
          <Text style={[styles.listTitle, { color: theme.text }]}>سجل الديون القائمة</Text>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconBg, { backgroundColor: theme.card }]}>
              <CreditCard size={64} color={theme.textSecondary} style={{ opacity: 0.3 }} />
            </View>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>لا توجد ديون مسجلة حالياً</Text>
          </View>
        }
      />

      {/* Settle Debt Modal */}
      <Modal visible={settleModalVisible} transparent animationType="slide" onRequestClose={() => setSettleModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => setSettleModalVisible(false)}><View style={{ flex: 1 }} /></TouchableWithoutFeedback>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSettleModalVisible(false)}><X size={24} color={theme.text} /></TouchableOpacity>
              <Text style={[styles.modalTitle, { color: theme.text }]}>تسديد مبلغ من الدين</Text>
            </View>

            <View style={styles.modalBody}>
              <View style={[styles.debtSummaryBox, { backgroundColor: theme.background }]}>
                <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>إجمالي الدين على {selectedDebt?.name}</Text>
                <Text style={[styles.summaryValue, { color: theme.text }]}>{selectedDebt?.amount} {selectedDebt?.currency}</Text>
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>المبلغ المدفوع الآن:</Text>
              <View style={[styles.amountInputRow, { borderColor: theme.border, backgroundColor: theme.background }]}>
                <Text style={[styles.currencyTag, { color: theme.primary }]}>{selectedAccount?.currency === 'TRY' ? 'TL' : '$'}</Text>
                <TextInput
                  style={[styles.modalInput, { color: theme.text }]}
                  keyboardType="numeric"
                  value={settleAmount}
                  onChangeText={setSettleAmount}
                  autoFocus
                />
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 20 }]}>إيداع في محفظة:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 10 }}>
                {accounts.map((acc) => {
                  const isSelected = settleAccountId === acc.id;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.miniAccCard, { height: 60, backgroundColor: isSelected ? theme.primary : theme.background, borderColor: theme.border }]}
                      onPress={() => setSettleAccountId(acc.id)}
                    >
                      <Text style={{ color: isSelected ? '#fff' : theme.text, fontSize: 11, fontWeight: 'bold' }}>{acc.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.success }]} onPress={handleSettleDebt}>
                <Check size={22} color="#fff" style={{ marginLeft: 8 }} />
                <Text style={styles.confirmBtnText}>تأكيد عملية الاستلام</Text>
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

  // Add Card
  addCard: {
    margin: SIZES.padding, padding: 18, borderRadius: 24, borderWidth: 1,
    elevation: 4, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10,
  },
  typeToggleRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 18 },
  typeBtn: { flex: 1, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.05)' },
  typeBtnText: { fontSize: 13, fontWeight: 'bold', color: '#64748B' },
  inputRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  inputField: { height: 50 },
  input: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, textAlign: 'right', fontSize: 15 },
  plusBtn: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  miniAccCard: { width: 80, height: 70, borderRadius: 14, borderWidth: 1, justifyContent: 'center', alignItems: 'center', padding: 6 },
  miniAccName: { fontSize: 10, fontWeight: 'bold', marginTop: 4, textAlign: 'center' },
  miniAccCurr: { fontSize: 9 },

  // List
  listContent: { paddingHorizontal: SIZES.padding, paddingBottom: 40 },
  listTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginBottom: 16 },

  // Debt Card
  debtCard: { borderRadius: 24, borderWidth: 1, marginBottom: 14, overflow: 'hidden' },
  debtHeader: { flexDirection: 'row-reverse', alignItems: 'center', padding: 16, justifyContent: 'space-between' },
  typeIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  debtMainInfo: { flex: 1, alignItems: 'flex-end', marginRight: 14 },
  debtName: { fontSize: 16, fontWeight: 'bold' },
  accountRow: { flexDirection: 'row-reverse', alignItems: 'center', marginTop: 3 },
  accountLabel: { fontSize: 11 },
  statusToggle: { alignItems: 'flex-start' },
  paidBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  paidText: { fontSize: 10, fontWeight: 'bold' },
  pendingBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pendingText: { fontSize: 10, fontWeight: 'bold' },

  debtFooter: { flexDirection: 'row-reverse', alignItems: 'center', padding: 14, borderTopWidth: 1, justifyContent: 'space-between' },
  amountInfo: { alignItems: 'flex-end' },
  amountValue: { fontSize: 18, fontWeight: 'bold' },
  amountLabel: { fontSize: 10 },
  debtActions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  settleBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  settleBtnText: { fontSize: 11, fontWeight: 'bold' },
  actionIcon: { padding: 4 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  debtSummaryBox: { padding: 16, borderRadius: 16, alignItems: 'center', marginBottom: 20 },
  summaryLabel: { fontSize: 12, marginBottom: 4 },
  summaryValue: { fontSize: 22, fontWeight: 'bold' },
  inputLabel: { fontSize: 13, fontWeight: '600', textAlign: 'right', marginBottom: 8 },
  amountInputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, height: 60, paddingHorizontal: 16 },
  currencyTag: { fontSize: 20, fontWeight: 'bold', marginRight: 12 },
  modalInput: { flex: 1, fontSize: 24, fontWeight: 'bold' },
  confirmBtn: { height: 56, borderRadius: 18, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  confirmBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyIconBg: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyText: { fontSize: 14 },
});

export default DebtsScreen;
