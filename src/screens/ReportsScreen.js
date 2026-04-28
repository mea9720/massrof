import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  Dimensions, TouchableOpacity
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  TrendingUp, TrendingDown, DollarSign, Activity,
  ArrowUpRight, ArrowDownRight, Wallet, Calendar
} from 'lucide-react-native';

const CHART_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];

const ReportsScreen = () => {
  const { transactions, debts, accounts, isDarkMode } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const screenWidth = Dimensions.get('window').width;
  const [activeFilter, setActiveFilter] = useState('all'); // all, income, expense

  // ── Totals ──
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const netBalance = totalIncome - totalExpense;

  const totalDebts = debts
    .filter(d => d.status === 'pending' && d.type === 'owe_me')
    .reduce((s, d) => s + parseFloat(d.amount), 0);

  // ── Expense by Category ──
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const categoryTotals = {};
  expenseTransactions.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
  });
  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxCat = sortedCategories[0]?.[1] || 1;

  // ── Recent Transactions ──
  const filtered = transactions
    .filter(t => activeFilter === 'all' || t.type === activeFilter)
    .slice(0, 7);

  // ── Accounts Summary ──
  const getAccountBalance = (accountId) => {
    const inc = transactions.filter(t => t.type === 'income' && t.accountId === accountId)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    const exp = transactions.filter(t => t.type === 'expense' && t.accountId === accountId)
      .reduce((s, t) => s + parseFloat(t.amount), 0);
    return inc - exp;
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>

      {/* ── KPI Cards ── */}
      <View style={[styles.kpiRow, { paddingHorizontal: SIZES.padding }]}>
        <KpiCard
          label="إجمالي الدخل"
          value={`$${totalIncome.toFixed(0)}`}
          icon={<TrendingUp size={20} color="#10B981" />}
          color="#10B981"
          bg="#10B98115"
          theme={theme}
        />
        <KpiCard
          label="إجمالي المصاريف"
          value={`$${totalExpense.toFixed(0)}`}
          icon={<TrendingDown size={20} color="#EF4444" />}
          color="#EF4444"
          bg="#EF444415"
          theme={theme}
        />
      </View>

      <View style={[styles.kpiRow, { paddingHorizontal: SIZES.padding, marginTop: 12 }]}>
        <KpiCard
          label="صافي الرصيد"
          value={`$${netBalance.toFixed(0)}`}
          icon={<DollarSign size={20} color="#6366F1" />}
          color="#6366F1"
          bg="#6366F115"
          theme={theme}
        />
        <KpiCard
          label="ديون قيد التحصيل"
          value={`$${totalDebts.toFixed(0)}`}
          icon={<Activity size={20} color="#F59E0B" />}
          color="#F59E0B"
          bg="#F59E0B15"
          theme={theme}
        />
      </View>

      {/* ── Income vs Expense Bar ── */}
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, marginHorizontal: SIZES.padding }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>نسبة الدخل مقابل المصاريف</Text>
        <View style={styles.barTrack}>
          {totalIncome + totalExpense > 0 ? (
            <>
              <View style={[styles.barSegment, {
                flex: totalIncome / (totalIncome + totalExpense),
                backgroundColor: '#10B981',
                borderTopLeftRadius: 6, borderBottomLeftRadius: 6
              }]} />
              <View style={[styles.barSegment, {
                flex: totalExpense / (totalIncome + totalExpense),
                backgroundColor: '#EF4444',
                borderTopRightRadius: 6, borderBottomRightRadius: 6
              }]} />
            </>
          ) : (
            <View style={[styles.barSegment, { flex: 1, backgroundColor: theme.border }]} />
          )}
        </View>
        <View style={styles.barLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
            <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
              مصاريف {totalIncome + totalExpense > 0 ? Math.round(totalExpense / (totalIncome + totalExpense) * 100) : 0}%
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
            <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
              دخل {totalIncome + totalExpense > 0 ? Math.round(totalIncome / (totalIncome + totalExpense) * 100) : 0}%
            </Text>
          </View>
        </View>
      </View>

      {/* ── Expense by Category ── */}
      {sortedCategories.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, marginHorizontal: SIZES.padding }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>المصاريف حسب الفئة</Text>
          {sortedCategories.map(([cat, amount], i) => (
            <View key={cat} style={styles.catRow}>
              <Text style={[styles.catAmount, { color: CHART_COLORS[i % 7] }]}>
                ${amount.toFixed(1)}
              </Text>
              <View style={styles.catBarWrapper}>
                <View style={[styles.catBarFill, {
                  width: `${(amount / maxCat) * 100}%`,
                  backgroundColor: CHART_COLORS[i % 7],
                }]} />
              </View>
              <Text style={[styles.catLabel, { color: theme.text }]}>{cat}</Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Accounts Balance ── */}
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, marginHorizontal: SIZES.padding }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>رصيد الحسابات</Text>
        {accounts.map((acc) => {
          const balance = getAccountBalance(acc.id);
          const isPositive = balance >= 0;
          return (
            <View key={acc.id} style={[styles.accRow, { borderBottomColor: theme.border }]}>
              <View style={styles.accRight}>
                <Text style={[styles.accBalance, { color: isPositive ? '#10B981' : '#EF4444' }]}>
                  {isPositive ? '+' : ''}{balance.toFixed(2)} {acc.currency === 'TRY' ? 'TL' : '$'}
                </Text>
              </View>
              <View style={styles.accLeft}>
                <Text style={[styles.accName, { color: theme.text }]}>{acc.name}</Text>
                <Text style={[styles.accCurrency, { color: theme.textSecondary }]}>{acc.currency}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* ── Recent Transactions ── */}
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, marginHorizontal: SIZES.padding, marginBottom: 30 }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>آخر العمليات</Text>
        
        {/* Filter Tabs */}
        <View style={[styles.filterRow, { backgroundColor: theme.background }]}>
          {[['all', 'الكل'], ['income', 'دخل'], ['expense', 'مصاريف']].map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[styles.filterTab, activeFilter === key && { backgroundColor: theme.primary }]}
              onPress={() => setActiveFilter(key)}
            >
              <Text style={{ color: activeFilter === key ? '#fff' : theme.textSecondary, fontSize: 13, fontWeight: '600' }}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {filtered.length === 0 ? (
          <Text style={[styles.noData, { color: theme.textSecondary }]}>لا توجد عمليات</Text>
        ) : (
          filtered.map((t) => {
            const isIncome = t.type === 'income';
            return (
              <View key={t.id} style={[styles.txRow, { borderBottomColor: theme.border }]}>
                <View style={[styles.txIcon, { backgroundColor: isIncome ? '#10B98115' : '#EF444415' }]}>
                  {isIncome
                    ? <ArrowUpRight size={18} color="#10B981" />
                    : <ArrowDownRight size={18} color="#EF4444" />
                  }
                </View>
                <View style={styles.txDetails}>
                  <Text style={[styles.txNote, { color: theme.text }]} numberOfLines={1}>
                    {t.note || t.category}
                  </Text>
                  <Text style={[styles.txDate, { color: theme.textSecondary }]}>
                    {new Date(t.date).toLocaleDateString('ar-EG')}
                  </Text>
                </View>
                <Text style={[styles.txAmount, { color: isIncome ? '#10B981' : '#EF4444' }]}>
                  {isIncome ? '+' : '-'}{parseFloat(t.amount).toFixed(2)} {t.currency === 'TRY' ? 'TL' : '$'}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
};

// ── KPI Card Component ──
const KpiCard = ({ label, value, icon, color, bg, theme }) => (
  <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border, flex: 1 }]}>
    <View style={styles.kpiTop}>
      <View style={[styles.kpiIcon, { backgroundColor: bg }]}>{icon}</View>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
    </View>
    <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 16 },
  kpiRow: { flexDirection: 'row', gap: 12 },
  kpiCard: {
    borderRadius: 16, padding: 16, borderWidth: 1,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 4,
  },
  kpiTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  kpiIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  kpiValue: { fontSize: 22, fontWeight: 'bold' },
  kpiLabel: { fontSize: 12, textAlign: 'right' },
  card: {
    borderRadius: 18, padding: 18, borderWidth: 1, marginTop: 16,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'right', marginBottom: 16 },
  // Bar
  barTrack: { height: 12, flexDirection: 'row', borderRadius: 6, overflow: 'hidden', backgroundColor: '#E5E7EB', marginBottom: 12 },
  barSegment: { height: '100%' },
  barLegend: { flexDirection: 'row-reverse', justifyContent: 'flex-start', gap: 20 },
  legendItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  // Category
  catRow: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 12, gap: 10 },
  catLabel: { fontSize: 13, fontWeight: '500', width: 90, textAlign: 'right' },
  catBarWrapper: { flex: 1, height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 4 },
  catAmount: { fontSize: 12, fontWeight: 'bold', width: 55, textAlign: 'left' },
  // Accounts
  accRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1 },
  accLeft: { alignItems: 'flex-end' },
  accRight: { alignItems: 'flex-start', justifyContent: 'center' },
  accName: { fontSize: 15, fontWeight: '600' },
  accCurrency: { fontSize: 12, marginTop: 2 },
  accBalance: { fontSize: 16, fontWeight: 'bold' },
  // Transactions
  filterRow: { flexDirection: 'row-reverse', borderRadius: 10, padding: 4, marginBottom: 14 },
  filterTab: { flex: 1, paddingVertical: 7, borderRadius: 8, alignItems: 'center' },
  txRow: { flexDirection: 'row-reverse', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, gap: 12 },
  txIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  txDetails: { flex: 1, alignItems: 'flex-end' },
  txNote: { fontSize: 14, fontWeight: '500' },
  txDate: { fontSize: 12, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: 'bold' },
  noData: { textAlign: 'center', marginVertical: 20, fontSize: 14 },
});

export default ReportsScreen;
