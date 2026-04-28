import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import { Check, CreditCard, Smartphone, Wallet } from 'lucide-react-native';

const AddTransactionScreen = ({ navigation }) => {
  const { categories, addTransaction, addTransfer, accounts, isDarkMode, isRTL } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [type, setType] = useState('expense'); // 'expense', 'income', 'transfer'
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '1');
  const [toAccountId, setToAccountId] = useState(accounts[1]?.id || '2');

  const selectedAccount = accounts.find(a => a.id === accountId);
  const currency = selectedAccount?.currency || 'USD';

  const handleSave = () => {
    if (!amount) return;

    if (type === 'transfer') {
      if (accountId === toAccountId) {
        Alert.alert('خطأ', 'لا يمكن التحويل لنفس الحساب');
        return;
      }
      addTransfer({
        fromAccountId: accountId,
        toAccountId,
        amount: parseFloat(amount),
        note,
      });
    } else {
      if (!category) return;
      addTransaction({
        type,
        amount: parseFloat(amount),
        category,
        note,
        currency,
        accountId,
        date: new Date().toISOString(),
      });
    }

    navigation.navigate('Dashboard');
    setAmount('');
    setCategory('');
    setNote('');
  };

  const currentCategories = type === 'expense' ? categories.expense : categories.income;

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Type Toggle */}
        <View style={[styles.toggleContainer, { backgroundColor: theme.card, flexDirection: 'row-reverse', marginBottom: SIZES.padding }]}>
          <TouchableOpacity 
            style={[styles.toggleButton, type === 'expense' && { backgroundColor: COLORS.light.danger }]}
            onPress={() => { setType('expense'); setCategory(''); }}
          >
            <Text style={[styles.toggleText, type === 'expense' && styles.activeToggleText]}>مصروف</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleButton, type === 'income' && { backgroundColor: COLORS.light.success }]}
            onPress={() => { setType('income'); setCategory(''); }}
          >
            <Text style={[styles.toggleText, type === 'income' && styles.activeToggleText]}>دخل</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleButton, type === 'transfer' && { backgroundColor: theme.primary }]}
            onPress={() => { setType('transfer'); setCategory('تحويل'); }}
          >
            <Text style={[styles.toggleText, type === 'transfer' && styles.activeToggleText]}>تحويل</Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <View style={[styles.inputGroup, { alignItems: 'flex-end' }]}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>المبلغ</Text>
          <TextInput
            style={[styles.amountInput, { color: theme.text, textAlign: 'right' }]}
            placeholder="0.00"
            placeholderTextColor={theme.textSecondary}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        {/* Account Selection (Source for all, or 'From' for transfer) */}
        <View style={[styles.inputGroup, { alignItems: 'flex-end' }]}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {type === 'transfer' ? 'من حساب' : 'الحساب / طريقة الدفع'}
          </Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ flexDirection: 'row-reverse', paddingLeft: 4 }}
          >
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
                    { backgroundColor: isSelected ? theme.primary : theme.card, borderColor: theme.border },
                    isSelected && { elevation: 4, shadowColor: theme.primary, shadowOpacity: 0.3, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } }
                  ]}
                  onPress={() => setAccountId(acc.id)}
                >
                  <Icon size={20} color={isSelected ? '#fff' : theme.textSecondary} />
                  <Text style={[styles.accountCardName, { color: isSelected ? '#fff' : theme.text }]}>{acc.name}</Text>
                  <Text style={[styles.accountCardCurrency, { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.textSecondary }]}>{acc.currency}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* To Account Selection (Only for transfer) */}
        {type === 'transfer' && (
          <View style={[styles.inputGroup, { alignItems: 'flex-end' }]}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>إلى حساب</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              contentContainerStyle={{ flexDirection: 'row-reverse', paddingLeft: 4 }}
            >
              {accounts.map((acc) => {
                const isSelected = toAccountId === acc.id;
                let Icon = Wallet;
                if (acc.name.includes('بنك')) Icon = CreditCard;
                if (acc.name.includes('شام')) Icon = Smartphone;

                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.accountCard,
                      { backgroundColor: isSelected ? COLORS.light.success : theme.card, borderColor: theme.border },
                      isSelected && { elevation: 4, shadowColor: COLORS.light.success, shadowOpacity: 0.3, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } }
                    ]}
                    onPress={() => setToAccountId(acc.id)}
                  >
                    <Icon size={20} color={isSelected ? '#fff' : theme.textSecondary} />
                    <Text style={[styles.accountCardName, { color: isSelected ? '#fff' : theme.text }]}>{acc.name}</Text>
                    <Text style={[styles.accountCardCurrency, { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.textSecondary }]}>{acc.currency}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Category Selection (Not for transfer) */}
        {type !== 'transfer' && (
          <View style={[styles.inputGroup, { alignItems: 'flex-end' }]}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>الفئة</Text>
            <View style={[styles.categoryList, { flexDirection: 'row-reverse' }]}>
              {currentCategories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    { backgroundColor: theme.card, borderColor: theme.border },
                    category === cat && { backgroundColor: theme.primary, borderColor: theme.primary }
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.categoryText, { color: theme.text }, category === cat && { color: '#fff' }]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Note Input */}
        <View style={[styles.inputGroup, { alignItems: 'flex-end' }]}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>ملاحظة (اختياري)</Text>
          <TextInput
            style={[styles.noteInput, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border, textAlign: 'right' }]}
            placeholder="أضف ملاحظة..."
            placeholderTextColor={theme.textSecondary}
            multiline
            value={note}
            onChangeText={setNote}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: theme.primary }]}
          onPress={handleSave}
        >
          <Check size={24} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.saveButtonText}>حفظ العملية</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SIZES.padding,
  },
  toggleContainer: {
    borderRadius: SIZES.radius,
    padding: 4,
    marginBottom: SIZES.xxl,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: SIZES.radius - 2,
  },
  toggleText: {
    fontSize: SIZES.medium,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeToggleText: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: SIZES.xxl,
  },
  label: {
    fontSize: SIZES.font,
    marginBottom: SIZES.base,
    fontWeight: '500',
  },
  amountInput: {
    fontSize: SIZES.xxl * 1.5,
    fontWeight: 'bold',
    width: '100%',
    paddingVertical: SIZES.base,
  },
  categoryList: {
    flexWrap: 'wrap',
    marginTop: SIZES.base,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
    marginLeft: 8,
  },
  categoryText: {
    fontSize: SIZES.font,
  },
  noteInput: {
    width: '100%',
    minHeight: 100,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    padding: SIZES.padding,
    fontSize: SIZES.font,
    textAlignVertical: 'top',
  },
  saveButton: {
    height: 56,
    borderRadius: SIZES.radius,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SIZES.padding,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: SIZES.large,
    fontWeight: 'bold',
  },
  accountCard: {
    width: 100,
    height: 90,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  accountCardName: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  accountCardCurrency: {
    fontSize: 10,
    marginTop: 2,
  },
});

export default AddTransactionScreen;
