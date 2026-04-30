import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  Dimensions, TouchableOpacity, StatusBar
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  LineChart,
  BarChart,
  PieChart,
} from "react-native-chart-kit";
import {
  TrendingUp, TrendingDown, Activity,
  ArrowUpRight, ArrowDownRight, Wallet,
  Coins, PieChart as PieIcon, BarChart3, LineChart as LineIcon,
  Clock, Calendar as CalendarIcon
} from 'lucide-react-native';

const screenWidth = Dimensions.get("window").width;
const CHART_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];

const ReportsScreen = () => {
  const { transactions, debts, accounts, isDarkMode, rechargeTransactions } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  const [activeCurrency, setActiveCurrency] = useState('USD');
  const [timeRange, setTimeRange] = useState('month'); // weekly, month, year, all

  const getCurrencySymbol = (curr) => {
    switch (curr) {
      case 'USD': return '$';
      case 'TRY': return 'TL';
      case 'SYP': return 'LS';
      default: return curr;
    }
  };

  // ── Time Filtering Logic ──
  const filterByTime = (data) => {
    const now = new Date();
    return data.filter(item => {
      const itemDate = new Date(item.date);
      switch (timeRange) {
        case 'weekly':
          const oneWeekAgo = new Date();
          oneWeekAgo.setDate(now.getDate() - 7);
          return itemDate >= oneWeekAgo;
        case 'month':
          return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
        case 'year':
          return itemDate.getFullYear() === now.getFullYear();
        case 'all':
          return true;
        default:
          return true;
      }
    });
  };

  const filteredTransactions = filterByTime(transactions).filter(t => t.currency === activeCurrency);
  const filteredRecharges = filterByTime(rechargeTransactions);
  const currencyDebts = debts.filter(d => d.currency === activeCurrency && d.status !== 'paid');

  const cashIncome = filteredTransactions.filter(t => t.type === 'income').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
  const cashExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
  
  const debtSales = activeCurrency === 'TRY' ? filteredRecharges
    .filter(r => r.paymentType === 'debt')
    .reduce((s, r) => s + (parseFloat(r.salePrice) || 0), 0) : 0;

  const rechargeCosts = activeCurrency === 'TRY' ? filteredRecharges
    .reduce((s, r) => s + (parseFloat(r.amount) || 0), 0) : 0;

  const totalIncome = cashIncome + debtSales;
  const totalExpense = cashExpense + rechargeCosts;
  const netBalance = totalIncome - totalExpense;
  const pendingDebts = currencyDebts.filter(d => d.type === 'owe_me').reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);

  // ── Real Logical Chart Data ──
  const getLineChartData = () => {
    const now = new Date();
    let labels = [];
    let incomeData = [];
    let expenseData = [];

    if (timeRange === 'year') {
      // Logic for 12 Months
      labels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
      for (let m = 0; m < 12; m++) {
        const monthTransactions = transactions.filter(t => {
          const d = new Date(t.date);
          return d.getMonth() === m && d.getFullYear() === now.getFullYear() && t.currency === activeCurrency;
        });
        incomeData.push(monthTransactions.filter(t => t.type === 'income').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0));
        expenseData.push(monthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0));
      }
    } else {
      // Logic for last 7 intervals (Days or Weeks)
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayStr = d.toISOString().split('T')[0];
        labels.push(d.getDate().toString());
        
        const dayTransactions = transactions.filter(t => t.date.startsWith(dayStr) && t.currency === activeCurrency);
        incomeData.push(dayTransactions.filter(t => t.type === 'income').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0));
        expenseData.push(dayTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0));
      }
    }

    return {
      labels,
      datasets: [
        { data: incomeData, color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`, strokeWidth: 2 },
        { data: expenseData, color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`, strokeWidth: 2 }
      ]
    };
  };

  const lineChartData = getLineChartData();

  const categoryTotals = {};
  filteredTransactions.filter(t => t.type === 'expense').forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
  });
  
  const pieData = Object.entries(categoryTotals).map(([name, population], i) => ({
    name,
    population,
    color: CHART_COLORS[i % CHART_COLORS.length],
    legendFontColor: "transparent",
    legendFontSize: 0
  })).sort((a, b) => b.population - a.population).slice(0, 5);

  const chartConfig = {
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    color: (opacity = 1) => isDarkMode ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => theme.textSecondary,
    decimalPlaces: 0,
    propsForLabels: { fontSize: 8 }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      <View style={[styles.rangeTabs, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {[
          { id: 'weekly', label: 'الأسبوع' },
          { id: 'month', label: 'الشهر' },
          { id: 'year', label: 'السنة' },
          { id: 'all', label: 'الكل' }
        ].map((range) => (
          <TouchableOpacity key={range.id} style={[styles.rangeTab, timeRange === range.id && { backgroundColor: theme.primary }]} onPress={() => setTimeRange(range.id)}>
            <Text style={[styles.rangeTabText, { color: timeRange === range.id ? '#fff' : theme.textSecondary }]}>{range.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.currencyTabs, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {['USD', 'TRY', 'SYP'].map((curr) => (
          <TouchableOpacity key={curr} style={[styles.currencyTab, activeCurrency === curr && { backgroundColor: theme.primary }]} onPress={() => setActiveCurrency(curr)}>
            <Text style={[styles.currencyTabText, { color: activeCurrency === curr ? '#fff' : theme.textSecondary }]}>{curr}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.kpiContainer}>
        <View style={styles.kpiRow}>
          <KpiCard label="الدخل" value={totalIncome} symbol={getCurrencySymbol(activeCurrency)} color="#10B981" icon={TrendingUp} theme={theme} />
          <KpiCard label="المصاريف" value={totalExpense} symbol={getCurrencySymbol(activeCurrency)} color="#EF4444" icon={TrendingDown} theme={theme} />
        </View>
        <View style={styles.kpiRow}>
          <KpiCard label="الربح الصافي" value={netBalance} symbol={getCurrencySymbol(activeCurrency)} color={theme.primary} icon={Activity} theme={theme} />
          <KpiCard label="ديون معلقة" value={pendingDebts} symbol={getCurrencySymbol(activeCurrency)} color="#F59E0B" icon={Clock} theme={theme} />
        </View>
      </View>

      <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.chartHeader}>
          <LineIcon size={18} color={theme.primary} />
          <Text style={[styles.chartTitle, { color: theme.text }]}>تحليل الأداء (بيانات حقيقية)</Text>
        </View>
        <LineChart data={lineChartData} width={screenWidth - 60} height={180} chartConfig={chartConfig} bezier style={styles.chart} />
        <View style={styles.customLegend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} /><Text style={[styles.legendText, { color: theme.textSecondary }]}>المصاريف</Text></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#10B981' }]} /><Text style={[styles.legendText, { color: theme.textSecondary }]}>الدخل</Text></View>
        </View>
      </View>

      {pieData.length > 0 && (
        <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.chartHeader}>
            <PieIcon size={18} color={theme.primary} />
            <Text style={[styles.chartTitle, { color: theme.text }]}>توزيع الفئات لهذه الفترة</Text>
          </View>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', width: '100%' }}>
            <PieChart data={pieData} width={screenWidth / 2} height={140} chartConfig={chartConfig} accessor={"population"} backgroundColor={"transparent"} paddingLeft={"15"} hasLegend={false} absolute />
            <View style={styles.pieLegend}>
              {pieData.map((item, idx) => (
                <View key={idx} style={styles.legendRow}>
                  <Text style={[styles.legendText, { color: theme.text, flex: 1, textAlign: 'right' }]}>{item.name}</Text>
                  <View style={[styles.legendDot, { backgroundColor: item.color, marginLeft: 8 }]} />
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const KpiCard = ({ label, value, symbol, color, icon: Icon, theme }) => (
  <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
    <View style={[styles.kpiIconBg, { backgroundColor: color + '15' }]}><Icon size={18} color={color} /></View>
    <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>{label}</Text>
    <Text style={[styles.kpiValue, { color }]}>{symbol} {(value || 0).toLocaleString()}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  rangeTabs: { flexDirection: 'row-reverse', marginHorizontal: SIZES.padding, marginTop: 15, borderRadius: 15, borderWidth: 1, padding: 4, gap: 4 },
  rangeTab: { flex: 1, height: 38, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  rangeTabText: { fontSize: 11, fontWeight: 'bold' },
  currencyTabs: { flexDirection: 'row-reverse', margin: SIZES.padding, marginTop: 10, borderRadius: 15, borderWidth: 1, padding: 4, gap: 4 },
  currencyTab: { flex: 1, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  currencyTabText: { fontSize: 12, fontWeight: 'bold' },
  kpiContainer: { paddingHorizontal: SIZES.padding },
  kpiRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 10 },
  kpiCard: { flex: 1, padding: 12, borderRadius: 18, borderWidth: 1, alignItems: 'center' },
  kpiIconBg: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  kpiLabel: { fontSize: 10, marginBottom: 2 },
  kpiValue: { fontSize: 15, fontWeight: 'bold' },
  chartCard: { margin: SIZES.padding, padding: 20, borderRadius: 25, borderWidth: 1, alignItems: 'center' },
  chartHeader: { flexDirection: 'row-reverse', alignItems: 'center', alignSelf: 'flex-end', marginBottom: 15, gap: 8 },
  chartTitle: { fontSize: 15, fontWeight: 'bold' },
  chart: { marginVertical: 8, borderRadius: 16 },
  customLegend: { flexDirection: 'row-reverse', justifyContent: 'center', gap: 20, marginTop: 10 },
  legendItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, fontWeight: '600' },
  pieLegend: { flex: 1, gap: 8, paddingRight: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
});

export default ReportsScreen;
