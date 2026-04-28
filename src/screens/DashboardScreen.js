import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  TrendingDown, TrendingUp, Wallet, Trash2,
  ArrowUpRight, ArrowDownRight, CreditCard, Smartphone, Zap
} from 'lucide-react-native';

const ACCOUNT_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#8B5CF6', '#EC4899'];

const DashboardScreen = () => {
  const { transactions, debts, transfers, accounts, isDarkMode, deleteTransaction } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const calculateAccountBalance = (accId) => {
    const income = transactions
      .filter(t => t.type === 'income' && t.accountId === accId)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    const expense = transactions
      .filter(t => t.type === 'expense' && t.accountId === accId)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    const transfersOut = transfers
      .filter(t => t.fromAccountId === accId)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    const transfersIn = transfers
      .filter(t => t.toAccountId === accId)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    return income - expense - transfersOut + transfersIn;
  };

  const calculateGlobal = (curr) => {
    const income = transactions.filter(t => t.type === 'income' && t.currency === curr)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    const expense = transactions.filter(t => t.type === 'expense' && t.currency === curr)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    return { income, expense, net: income - expense };
  };

  const usd = calculateGlobal('USD');
  const tryData = calculateGlobal('TRY');
  const sypData = calculateGlobal('SYP');

  const pendingDebts = debts.filter(d => d.status === 'pending' && d.type === 'owe_me')
    .reduce((s, d) => s + parseFloat(d.amount), 0);

  const getAccountIcon = (name) => {
    if (name.includes('بنك')) return CreditCard;
    if (name.includes('شام')) return Smartphone;
    return Wallet;
  };

  const getCurrencySymbol = (curr) => {
    switch (curr) {
      case 'USD': return '$';
      case 'TRY': return 'TL';
      case 'SYP': return 'LS';
      default: return curr;
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* ── Hero Balance Card ── */}
      <View style={styles.heroCard}>
        <View style={styles.heroGradient} />
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>الرصيد الإجمالي الرئيسي</Text>
          <Text style={styles.heroAmount}>${usd.net.toFixed(2)}</Text>
          
          <View style={styles.multiCurrencyRow}>
            <View style={styles.currBadge}>
              <Text style={styles.heroSubLabel}>TL {tryData.net.toFixed(0)}</Text>
            </View>
            <View style={styles.currBadge}>
              <Text style={styles.heroSubLabel}>LS {sypData.net.toFixed(0)}</Text>
            </View>
          </View>

          <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <ArrowDownRight size={16} color="rgba(255,255,255,0.9)" />
              <View style={{ alignItems: 'flex-end', marginRight: 6 }}>
                <Text style={styles.heroStatLabel}>مصاريف ($)</Text>
                <Text style={styles.heroStatValue}>${usd.expense.toFixed(0)}</Text>
              </View>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <ArrowUpRight size={16} color="rgba(255,255,255,0.9)" />
              <View style={{ alignItems: 'flex-end', marginRight: 6 }}>
                <Text style={styles.heroStatLabel}>دخل ($)</Text>
                <Text style={styles.heroStatValue}>${usd.income.toFixed(0)}</Text>
              </View>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <Wallet size={16} color="rgba(255,255,255,0.9)" />
              <View style={{ alignItems: 'flex-end', marginRight: 6 }}>
                <Text style={styles.heroStatLabel}>ديون لي</Text>
                <Text style={styles.heroStatValue}>${pendingDebts.toFixed(0)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Decorative circles */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      {/* ── Account Cards ── */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>محافظي</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 12, paddingLeft: 4 }}>
          {accounts.map((acc, i) => {
            const balance = calculateAccountBalance(acc.id);
            const color = ACCOUNT_COLORS[i % 6];
            const Icon = getAccountIcon(acc.name);
            const isPositive = balance >= 0;
            return (
              <View key={acc.id} style={[styles.accountCard, { backgroundColor: color }]}>
                <View style={styles.accountCardTop}>
                  <Text style={styles.accountCardCurrency}>{acc.currency}</Text>
                  <View style={styles.accountIconBg}>
                    <Icon size={18} color="#fff" />
                  </View>
                </View>
                <Text style={styles.accountCardName} numberOfLines={1}>{acc.name}</Text>
                <Text style={styles.accountCardBalance}>
                  {getCurrencySymbol(acc.currency)} {balance.toLocaleString()}
                </Text>
                <View style={[styles.accountTrend, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <Text style={{ color: '#fff', fontSize: 11 }}>
                    {isPositive ? '▲ إيجابي' : '▼ سالب'}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Recent Transactions ── */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>آخر العمليات</Text>
        <View style={[styles.txCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Wallet size={40} color={theme.textSecondary} style={{ opacity: 0.4 }} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>لا توجد عمليات بعد</Text>
            </View>
          ) : (
            transactions.slice(0, 10).map((item, index) => {
              const account = accounts.find(a => a.id === item.accountId);
              const isIncome = item.type === 'income';
              return (
                <View
                  key={item.id}
                  style={[
                    styles.txRow,
                    { borderBottomColor: theme.border },
                    index === Math.min(transactions.length, 10) - 1 && { borderBottomWidth: 0 }
                  ]}
                >
                  <TouchableOpacity onPress={() => deleteTransaction(item.id)} style={styles.txDelete}>
                    <Trash2 size={15} color={theme.textSecondary} />
                  </TouchableOpacity>

                  <View style={styles.txInfo}>
                    <Text style={[styles.txCategory, { color: theme.text }]} numberOfLines={1}>
                      {item.note || item.category}
                    </Text>
                    <Text style={[styles.txMeta, { color: theme.textSecondary }]}>
                      {new Date(item.date).toLocaleDateString('ar-EG')} • {account?.name || ''}
                    </Text>
                  </View>

                  <View style={[styles.txIconBg, { backgroundColor: isIncome ? COLORS.light.successLight : COLORS.light.dangerLight }]}>
                    {isIncome
                      ? <ArrowUpRight size={18} color={COLORS.light.success} />
                      : <ArrowDownRight size={18} color={COLORS.light.danger} />
                    }
                  </View>

                  <Text style={[styles.txAmount, { color: isIncome ? COLORS.light.success : COLORS.light.danger }]}>
                    {isIncome ? '+' : '-'}{getCurrencySymbol(item.currency)}{parseFloat(item.amount).toLocaleString()}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Hero Card
  heroCard: {
    margin: SIZES.padding,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#6366F1',
    elevation: 8,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    minHeight: 220,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#6366F1',
  },
  heroContent: { padding: 22, zIndex: 2 },
  heroLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  heroAmount: { color: '#fff', fontSize: 42, fontWeight: 'bold', marginVertical: 4 },
  multiCurrencyRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 20 },
  currBadge: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  heroSubLabel: { color: '#fff', fontSize: 14, fontWeight: '600' },
  heroStats: { flexDirection: 'row-reverse', justifyContent: 'space-around' },
  heroStatItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  heroStatLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  heroStatValue: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  heroDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.25)' },
  circle1: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -40, left: -40,
  },
  circle2: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.07)', bottom: -20, left: 40,
  },

  // Section
  section: { paddingHorizontal: SIZES.padding, marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginBottom: 14 },

  // Account Cards
  accountCard: {
    width: 150, borderRadius: 20, padding: 16,
    elevation: 4, shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15, shadowRadius: 8,
  },
  accountCardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  accountIconBg: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },
  accountCardCurrency: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600' },
  accountCardName: { color: 'rgba(255,255,255,0.9)', fontSize: 12, textAlign: 'right', marginBottom: 6 },
  accountCardBalance: { color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 10 },
  accountTrend: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' },

  // Transactions
  txCard: {
    borderRadius: 20, borderWidth: 1, overflow: 'hidden',
    elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  txRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, gap: 10,
  },
  txIconBg: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txInfo: { flex: 1, alignItems: 'flex-end' },
  txCategory: { fontSize: 14, fontWeight: '600' },
  txMeta: { fontSize: 11, marginTop: 3 },
  txAmount: { fontSize: 14, fontWeight: 'bold', minWidth: 80, textAlign: 'left' },
  txDelete: { padding: 4 },

  emptyContainer: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { marginTop: 10, fontSize: 14 },
});

export default DashboardScreen;
