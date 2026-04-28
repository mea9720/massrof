import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, KeyboardAvoidingView, Platform, StatusBar
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  ShoppingBag, User, Wallet, CreditCard, Smartphone, Check,
  ArrowDownRight, ArrowUpRight, Calculator, UserPlus
} from 'lucide-react-native';

const OrderScreen = ({ navigation }) => {
  const { addTransaction, addDebt, accounts, isDarkMode, customers, addCustomer } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [itemName, setItemName] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentType, setPaymentType] = useState('debt'); // 'paid' or 'debt'
  const [accountId, setAccountId] = useState(accounts[0]?.id || '1');
  const [showCustomerList, setShowCustomerList] = useState(false);

  const selectedAccount = accounts.find(a => a.id === accountId);
  const currency = selectedAccount?.currency || 'USD';

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const profit = (parseFloat(salePrice) || 0) - (parseFloat(costPrice) || 0);

  const handleSave = () => {
    if (!itemName || !costPrice || !salePrice || (!selectedCustomer && !customerSearch)) {
      Alert.alert('تنبيه', 'يرجى ملء جميع الخانات واختيار زبون');
      return;
    }

    const cost = parseFloat(costPrice);
    const sale = parseFloat(salePrice);
    const finalCustomerName = selectedCustomer ? selectedCustomer.name : customerSearch;

    if (!selectedCustomer && customerSearch) {
      addCustomer(customerSearch);
    }

    // 1. Cost Expense
    addTransaction({
      type: 'expense',
      amount: cost,
      category: 'مشتريات لزبائن (تكلفة)',
      note: `تكلفة ${itemName} لـ ${finalCustomerName}`,
      currency: currency,
      accountId: accountId,
      date: new Date().toISOString(),
    });

    // 2. Sale Logic
    if (paymentType === 'debt') {
      addDebt({
        name: finalCustomerName,
        amount: sale,
        type: 'owe_me',
        currency: currency,
        accountId: accountId,
        note: `ثمن ${itemName} (مبيع)`,
      });
    } else {
      addTransaction({
        type: 'income',
        amount: sale,
        category: 'مبيعات',
        note: `مبيع ${itemName} لـ ${finalCustomerName}`,
        currency: currency,
        accountId: accountId,
        date: new Date().toISOString(),
      });
    }

    Alert.alert('نجاح ✅', `تم تسجيل عملية بيع ${itemName} بنجاح`);
    setItemName('');
    setCostPrice('');
    setSalePrice('');
    setCustomerSearch('');
    setSelectedCustomer(null);
    navigation.navigate('Dashboard');
  };

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setShowCustomerList(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header Icon & Title ── */}
        <View style={styles.header}>
          <View style={[styles.headerIconBg, { backgroundColor: theme.primaryLight }]}>
            <ShoppingBag size={32} color={theme.primary} />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>إنشاء طلب مبيعات جديد</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>سجل مبيعاتك وتابع أرباحك بدقة</Text>
        </View>

        {/* ── Form Section ── */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>

          {/* Customer Search */}
          <View style={[styles.inputGroup, { zIndex: 1000 }]}>
            <View style={styles.labelRow}>
              <User size={14} color={theme.primary} />
              <Text style={[styles.label, { color: theme.textSecondary }]}>الزبون</Text>
            </View>
            <View style={{ width: '100%' }}>
              <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                placeholder="ابحث عن زبون أو اكتب اسم جديد..."
                placeholderTextColor={theme.textSecondary}
                value={customerSearch}
                onChangeText={(text) => {
                  setCustomerSearch(text);
                  setSelectedCustomer(null);
                  setShowCustomerList(true);
                }}
                onFocus={() => setShowCustomerList(true)}
              />
              {showCustomerList && customerSearch.length > 0 && (
                <View style={[styles.dropdown, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map(c => (
                      <TouchableOpacity key={c.id} style={[styles.dropdownItem, { borderBottomColor: theme.border }]} onPress={() => selectCustomer(c)}>
                        <View style={styles.dropdownItemContent}>
                          <Text style={{ color: theme.text, fontWeight: '500' }}>{c.name}</Text>
                          <User size={16} color={theme.textSecondary} />
                        </View>
                      </TouchableOpacity>
                    ))
                  ) : (
                    <TouchableOpacity style={styles.dropdownItem} onPress={() => {
                      addCustomer(customerSearch.trim());
                      setSelectedCustomer({ name: customerSearch.trim(), id: 'temp' });
                      setShowCustomerList(false);
                    }}>
                      <View style={styles.dropdownItemContent}>
                        <Text style={{ color: theme.primary, fontWeight: '600' }}>إضافة "{customerSearch}" كزبون جديد</Text>
                        <UserPlus size={16} color={theme.primary} />
                      </View>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>

          {/* Item Name */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <ShoppingBag size={14} color={theme.primary} />
              <Text style={[styles.label, { color: theme.textSecondary }]}>اسم السلعة / الخدمة</Text>
            </View>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
              placeholder="مثلاً: هاتف آيفون 13"
              placeholderTextColor={theme.textSecondary}
              value={itemName}
              onChangeText={setItemName}
            />
          </View>

          {/* Cost & Sale Inputs */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
              <View style={styles.labelRow}>
                <ArrowDownRight size={14} color={COLORS.light.danger} />
                <Text style={[styles.label, { color: theme.textSecondary }]}>التكلفة عليّ</Text>
              </View>
              <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
                value={costPrice}
                onChangeText={setCostPrice}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <View style={styles.labelRow}>
                <ArrowUpRight size={14} color={COLORS.light.success} />
                <Text style={[styles.label, { color: theme.textSecondary }]}>سعر البيع</Text>
              </View>
              <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
                placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
                value={salePrice}
                onChangeText={setSalePrice}
              />
            </View>
          </View>

          {/* Profit Calculation Box */}
          {(costPrice || salePrice) ? (
            <View style={[styles.profitBox, { backgroundColor: profit >= 0 ? theme.successLight : theme.dangerLight }]}>
              <View style={styles.profitHeader}>
                <Calculator size={16} color={profit >= 0 ? theme.success : theme.danger} />
                <Text style={[styles.profitLabel, { color: profit >= 0 ? theme.success : theme.danger }]}>صافي الربح المتوقع</Text>
              </View>
              <Text style={[styles.profitValue, { color: profit >= 0 ? theme.success : theme.danger }]}>
                {profit.toFixed(2)} {currency}
              </Text>
            </View>
          ) : null}
        </View>

        {/* ── Payment & Account Cards ── */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>طريقة الدفع والمحفظة</Text>

          <View style={[styles.paymentToggle, { backgroundColor: theme.background }]}>
            <TouchableOpacity
              style={[styles.toggleBtn, paymentType === 'paid' && { backgroundColor: theme.success }]}
              onPress={() => setPaymentType('paid')}
            >
              <Text style={[styles.toggleText, paymentType === 'paid' && { color: '#fff' }]}>💵 كاش</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, paymentType === 'debt' && { backgroundColor: theme.danger }]}
              onPress={() => setPaymentType('debt')}
            >
              <Text style={[styles.toggleText, paymentType === 'debt' && { color: '#fff' }]}>📋 دين</Text>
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
                    styles.accountCard,
                    { backgroundColor: isSelected ? theme.primary : theme.background, borderColor: theme.border },
                    isSelected && { elevation: 4, shadowColor: theme.primary }
                  ]}
                  onPress={() => setAccountId(acc.id)}
                >
                  <View style={[styles.accIconBg, { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : theme.primary + '10' }]}>
                    <Icon size={18} color={isSelected ? '#fff' : theme.primary} />
                  </View>
                  <Text style={[styles.accName, { color: isSelected ? '#fff' : theme.text }]} numberOfLines={1}>{acc.name}</Text>
                  <Text style={[styles.accCurr, { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.textSecondary }]}>{acc.currency}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Save Button ── */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Check size={22} color="#fff" style={{ marginLeft: 8 }} />
          <Text style={styles.saveBtnText}>تأكيد وحفظ الطلب</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: SIZES.padding },
  header: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
  headerIconBg: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 22, fontWeight: 'bold' },
  subtitle: { fontSize: 13, marginTop: 4 },

  card: {
    borderRadius: 24, borderWidth: 1, padding: 20, marginBottom: 16,
    elevation: 2, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', textAlign: 'right', marginBottom: 16 },

  inputGroup: { marginBottom: 18 },
  labelRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    width: '100%', height: 52, borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 16, fontSize: 15, textAlign: 'right',
  },

  row: { flexDirection: 'row-reverse' },

  dropdown: {
    position: 'absolute', top: 56, left: 0, right: 0,
    borderRadius: 14, borderWidth: 1, maxHeight: 180, zIndex: 2000,
    elevation: 10, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 12,
  },
  dropdownItem: { padding: 16, borderBottomWidth: 1 },
  dropdownItemContent: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },

  profitBox: { borderRadius: 16, padding: 16, marginTop: 4, alignItems: 'center' },
  profitHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginBottom: 4 },
  profitLabel: { fontSize: 12, fontWeight: 'bold' },
  profitValue: { fontSize: 22, fontWeight: 'bold' },

  paymentToggle: { flexDirection: 'row-reverse', borderRadius: 14, padding: 4, height: 52 },
  toggleBtn: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 11 },
  toggleText: { fontSize: 14, fontWeight: 'bold' },

  accountCard: {
    width: 88, height: 100, borderRadius: 18, borderWidth: 1,
    padding: 10, alignItems: 'center', justifyContent: 'center',
  },
  accIconBg: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  accName: { fontSize: 11, fontWeight: 'bold', textAlign: 'center', marginBottom: 2 },
  accCurr: { fontSize: 10 },

  saveBtn: {
    height: 60, borderRadius: 18, flexDirection: 'row-reverse',
    justifyContent: 'center', alignItems: 'center',
    elevation: 6, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});

export default OrderScreen;
