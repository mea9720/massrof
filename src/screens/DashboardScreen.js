import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, Modal, TextInput, TouchableWithoutFeedback,
  LayoutAnimation, Platform, UIManager
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import {
  TrendingDown, TrendingUp, Wallet, Trash2,
  ArrowUpRight, ArrowDownRight, CreditCard, Smartphone, Zap, Gamepad2,
  Settings2, Check, AlertCircle, Info, X, PieChart, Landmark, ChevronDown, ChevronUp, Eye, Sparkles, Settings
} from 'lucide-react-native';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const ACCOUNT_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#8B5CF6', '#EC4899'];

const DashboardScreen = () => {
  const navigation = useNavigation();
  const { 
    transactions, debts, transfers, accounts, isDarkMode, 
    deleteTransaction, systemBalance, exchangeRates, updateExchangeRates,
    hasSeenWelcomeAlert, markAlertAsSeen, userType
  } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [rateModalVisible, setRateModalVisible] = useState(false);
  const [breakdownModalVisible, setBreakdownModalVisible] = useState(false);
  const [welcomeModalVisible, setWelcomeModalVisible] = useState(false);
  const [selectedBreakdown, setSelectedBreakdown] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);

  const [tempRates, setTempRates] = useState({ 
    usdToTry: exchangeRates?.usdToTry?.toString() || '34', 
    usdToSyp: exchangeRates?.usdToSyp?.toString() || '15000' 
  });

  useEffect(() => {
    if (!hasSeenWelcomeAlert) {
      setTimeout(() => {
        setWelcomeModalVisible(true);
      }, 800);
    }
  }, [hasSeenWelcomeAlert]);

  const handleCloseWelcome = () => {
    setWelcomeModalVisible(false);
    markAlertAsSeen();
  };

  const handleGoToSettings = () => {
    setWelcomeModalVisible(false);
    markAlertAsSeen();
    navigation.navigate('Settings');
  };

  const handleUpdateRates = () => {
    updateExchangeRates({
      usdToTry: parseFloat(tempRates.usdToTry) || 0,
      usdToSyp: parseFloat(tempRates.usdToSyp) || 0,
    });
    setRateModalVisible(false);
  };

  const calculateAccountBalance = (accId) => {
    const income = transactions
      .filter(t => t.type === 'income' && t.accountId === accId)
      .reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const expense = transactions
      .filter(t => t.type === 'expense' && t.accountId === accId)
      .reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const transfersOut = transfers
      .filter(t => t.fromAccountId === accId)
      .reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const transfersIn = transfers
      .filter(t => t.toAccountId === accId)
      .reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    return income - expense - transfersOut + transfersIn;
  };

  const toUsd = (amount, curr) => {
    const val = parseFloat(amount) || 0;
    if (curr === 'USD') return val;
    if (curr === 'TRY') return val / (exchangeRates?.usdToTry || 1);
    if (curr === 'SYP') return val / (exchangeRates?.usdToSyp || 1);
    return val;
  };

  const getNetPerCurrency = (curr) => {
    const accountSum = accounts
      .filter(a => a.currency === curr)
      .reduce((s, a) => s + calculateAccountBalance(a.id), 0);
    
    const systemSum = curr === 'TRY' ? (systemBalance || 0) : 0;
    
    const oweMeSum = debts
      .filter(d => d.currency === curr && d.type === 'owe_me' && d.status !== 'paid')
      .reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
      
    const iOweSum = debts
      .filter(d => d.currency === curr && d.type === 'i_owe' && d.status !== 'paid')
      .reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
      
    return accountSum + systemSum + oweMeSum - iOweSum;
  };

  const tryNet = getNetPerCurrency('TRY');
  const sypNet = getNetPerCurrency('SYP');
  const usdNet = getNetPerCurrency('USD');
  const grandTotalUsd = toUsd(tryNet, 'TRY') + toUsd(sypNet, 'SYP') + usdNet;

  const toggleSection = (section) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedSection(expandedSection === section ? null : section);
  };

  const showBreakdown = (curr) => {
    const cashList = accounts
      .filter(a => a.currency === curr)
      .map(a => ({ name: a.name, val: calculateAccountBalance(a.id) }));
    
    const system = curr === 'TRY' ? (systemBalance || 0) : 0;
    
    const oweMeList = debts
      .filter(d => d.currency === curr && d.type === 'owe_me' && d.status !== 'paid')
      .map(d => ({ name: d.name, val: parseFloat(d.amount) || 0 }));
      
    const iOweList = debts
      .filter(d => d.currency === curr && d.type === 'i_owe' && d.status !== 'paid')
      .map(d => ({ name: d.name, val: parseFloat(d.amount) || 0 }));

    setSelectedBreakdown({
      currency: curr,
      cashList,
      system,
      oweMeList,
      iOweList,
      cashTotal: cashList.reduce((s, i) => s + i.val, 0),
      oweMeTotal: oweMeList.reduce((s, i) => s + i.val, 0),
      iOweTotal: iOweList.reduce((s, i) => s + i.val, 0),
      total: cashList.reduce((s, i) => s + i.val, 0) + system + oweMeList.reduce((s, i) => s + i.val, 0) - iOweList.reduce((s, i) => s + i.val, 0)
    });
    setExpandedSection(null);
    setBreakdownModalVisible(true);
  };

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

  const oweMeTotalUsd = debts
    .filter(d => d.type === 'owe_me' && d.status !== 'paid')
    .reduce((sum, d) => sum + toUsd(parseFloat(d.amount), d.currency), 0);
    
  const iOweTotalUsd = debts
    .filter(d => d.type === 'i_owe' && d.status !== 'paid')
    .reduce((sum, d) => sum + toUsd(parseFloat(d.amount), d.currency), 0);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

        {/* ── Hero Balance Card ── */}
        <View style={styles.heroCard}>
          <View style={styles.heroGradient} />
          <View style={styles.heroContent}>
            <View style={styles.heroHeader}>
              <Text style={styles.heroLabel}>إجمالي الرصيد الصافي (USD)</Text>
              <TouchableOpacity 
                onPress={() => { 
                  setTempRates({ 
                    usdToTry: exchangeRates?.usdToTry?.toString() || '34', 
                    usdToSyp: exchangeRates?.usdToSyp?.toString() || '15000' 
                  }); 
                  setRateModalVisible(true); 
                }} 
                style={styles.rateBtn}
              >
                <Settings2 size={16} color="#fff" />
                <Text style={styles.rateBtnText}>أسعار الصرف</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.heroAmount}>${(grandTotalUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
            
            <View style={styles.multiCurrencyRow}>
              {['TRY', 'SYP', 'USD'].map((curr) => {
                const net = curr === 'TRY' ? tryNet : curr === 'SYP' ? sypNet : usdNet;
                return (
                  <TouchableOpacity key={curr} onPress={() => showBreakdown(curr)} style={styles.currBadge}>
                    <Text style={styles.heroSubLabel}>{getCurrencySymbol(curr)} {(net || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                    <Eye size={10} color="rgba(255,255,255,0.6)" style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.heroStats}>
              <View style={styles.heroStatItem}>
                <TrendingUp size={16} color="#10B981" />
                <View style={{ alignItems: 'flex-end', marginRight: 6 }}>
                  <Text style={styles.heroStatLabel}>لك (ديون)</Text>
                  <Text style={[styles.heroStatValue, { color: '#10B981' }]}>${(oweMeTotalUsd || 0).toFixed(0)}</Text>
                </View>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroStatItem}>
                <TrendingDown size={16} color="#F43F5E" />
                <View style={{ alignItems: 'flex-end', marginRight: 6 }}>
                  <Text style={styles.heroStatLabel}>عليك (ديون)</Text>
                  <Text style={[styles.heroStatValue, { color: '#F43F5E' }]}>${(iOweTotalUsd || 0).toFixed(0)}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ── Exchange Rate Info ── */}
        <View style={[styles.rateInfoRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Zap size={14} color={COLORS.light.warning} />
          <Text style={[styles.rateInfoText, { color: theme.textSecondary }]}>
            1$ = {exchangeRates?.usdToTry} TL  |  1$ = {exchangeRates?.usdToSyp} LS
          </Text>
        </View>

        {/* ── Account Cards ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>محافظي</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 12, paddingLeft: 4 }}>
            {/* System Balance Card - Only for Business Mode */}
            {userType === 'business' && (() => {
              const systemSupplierDebts = debts
                .filter(d => d.name === 'مورد الرصيد (سستم)' && d.status !== 'paid')
                .reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
              const netSystemValue = (systemBalance || 0) - systemSupplierDebts;
              const statusColor = netSystemValue >= 0 ? '#10B981' : '#F43F5E';
              return (
                <View style={[styles.accountCard, { backgroundColor: statusColor }]}>
                  <View style={styles.accountCardTop}>
                    <Text style={styles.accountCardCurrency}>TRY</Text>
                    <View style={styles.accountIconBg}>
                      <Gamepad2 size={18} color="#fff" />
                    </View>
                  </View>
                  <Text style={styles.accountCardName} numberOfLines={1}>صافي السستم</Text>
                  <Text style={styles.accountCardBalance}>TL {netSystemValue.toLocaleString()}</Text>
                  <View style={[styles.accountTrend, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Text style={{ color: '#fff', fontSize: 11 }}>{netSystemValue >= 0 ? '▲ رصيد متاح' : '▼ مطلوب تسديده'}</Text>
                  </View>
                </View>
              );
            })()}

            {accounts.map((acc, i) => {
              const balance = calculateAccountBalance(acc.id);
              const color = ACCOUNT_COLORS[i % 6];
              const Icon = getAccountIcon(acc.name);
              return (
                <View key={acc.id} style={[styles.accountCard, { backgroundColor: color }]}>
                  <View style={styles.accountCardTop}>
                    <Text style={styles.accountCardCurrency}>{acc.currency}</Text>
                    <View style={styles.accountIconBg}><Icon size={18} color="#fff" /></View>
                  </View>
                  <Text style={styles.accountCardName} numberOfLines={1}>{acc.name}</Text>
                  <Text style={styles.accountCardBalance}>{getCurrencySymbol(acc.currency)} {(balance || 0).toLocaleString()}</Text>
                  <View style={[styles.accountTrend, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Text style={{ color: '#fff', fontSize: 11 }}>{balance >= 0 ? '▲ إيجابي' : '▼ سالب'}</Text>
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
                  <View key={item.id} style={[styles.txRow, { borderBottomColor: theme.border }, index === Math.min(transactions.length, 10) - 1 && { borderBottomWidth: 0 }]}>
                    <TouchableOpacity onPress={() => deleteTransaction(item.id)} style={styles.txDelete}><Trash2 size={15} color={theme.textSecondary} /></TouchableOpacity>
                    <View style={styles.txInfo}>
                      <Text style={[styles.txCategory, { color: theme.text }]} numberOfLines={1}>{item.note || item.category}</Text>
                      <Text style={[styles.txMeta, { color: theme.textSecondary }]}>{new Date(item.date).toLocaleDateString('ar-EG')} • {account?.name || ''}</Text>
                    </View>
                    <View style={[styles.txIconBg, { backgroundColor: isIncome ? COLORS.light.successLight : COLORS.light.dangerLight }]}>
                      {isIncome ? <ArrowUpRight size={18} color={COLORS.light.success} /> : <ArrowDownRight size={18} color={COLORS.light.danger} />}
                    </View>
                    <Text style={[styles.txAmount, { color: isIncome ? COLORS.light.success : COLORS.light.danger }]}>
                      {isIncome ? '+' : '-'}{getCurrencySymbol(item.currency)}{(parseFloat(item.amount) || 0).toLocaleString()}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Welcome Setup Alert Modal ── */}
      <Modal visible={welcomeModalVisible} transparent animationType="fade">
        <View style={styles.welcomeOverlay}>
          <View style={[styles.welcomeBox, { backgroundColor: theme.card }]}>
            <View style={[styles.welcomeIconBg, { backgroundColor: theme.primaryLight }]}>
              <Sparkles size={40} color={theme.primary} />
            </View>
            <Text style={[styles.welcomeTitle, { color: theme.text }]}>بخطوة واحدة ابدأ رحلتك!</Text>
            <Text style={[styles.welcomeDesc, { color: theme.textSecondary }]}>
              يرجى التوجه إلى <Text style={{fontWeight:'bold', color: theme.primary}}>الإعدادات</Text> الآن لضبط محافظك (كاش، بنك) وتخصيص واجهة التطبيق لتناسب عملك بشكل مثالي.
            </Text>
            <View style={styles.welcomeActions}>
              <TouchableOpacity style={[styles.welcomeBtn, { backgroundColor: theme.primary }]} onPress={handleGoToSettings}>
                <Settings size={20} color="#fff" />
                <Text style={styles.welcomeBtnText}>اذهب للإعدادات الآن</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.welcomeLaterBtn} onPress={handleCloseWelcome}>
                <Text style={[styles.welcomeLaterText, { color: theme.textSecondary }]}>لاحقاً</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Currency Breakdown Modal ── */}
      <Modal visible={breakdownModalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setBreakdownModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalSheet, { backgroundColor: theme.card, maxHeight: '85%' }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>تفاصيل عملة {selectedBreakdown?.currency}</Text>
                  <TouchableOpacity onPress={() => setBreakdownModalVisible(false)}>
                    <X size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <BreakdownSection label="السيولة في المحافظ" value={selectedBreakdown?.cashTotal} curr={selectedBreakdown?.currency} icon={<Wallet size={20} color={theme.primary} />} items={selectedBreakdown?.cashList} isExpanded={expandedSection === 'cash'} onToggle={() => toggleSection('cash')} theme={theme} />
                  {selectedBreakdown?.currency === 'TRY' && <BreakdownSection label="رصيد السستم المتاح" value={selectedBreakdown?.system} curr="TRY" icon={<Gamepad2 size={20} color="#10B981" />} isExpanded={expandedSection === 'system'} onToggle={() => {}} theme={theme} hideToggle />}
                  <BreakdownSection label="ديون لك عند الناس" value={selectedBreakdown?.oweMeTotal} curr={selectedBreakdown?.currency} icon={<TrendingUp size={20} color="#10B981" />} items={selectedBreakdown?.oweMeList} isExpanded={expandedSection === 'oweMe'} onToggle={() => toggleSection('oweMe')} theme={theme} />
                  <BreakdownSection label="ديون عليك للناس" value={-selectedBreakdown?.iOweTotal} curr={selectedBreakdown?.currency} icon={<TrendingDown size={20} color="#F43F5E" />} items={selectedBreakdown?.iOweList} isExpanded={expandedSection === 'iOwe'} onToggle={() => toggleSection('iOwe')} theme={theme} isNegative />
                </ScrollView>

                <View style={[styles.breakdownTotal, { borderTopColor: theme.border }]}>
                  <Text style={[styles.totalLabel, { color: theme.text }]}>الصافي النهائي بالـ {selectedBreakdown?.currency}</Text>
                  <Text style={[styles.totalValue, { color: theme.primary }]}>{getCurrencySymbol(selectedBreakdown?.currency)} {(selectedBreakdown?.total || 0).toLocaleString()}</Text>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── Rate Settings Modal ── */}
      <Modal visible={rateModalVisible} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setRateModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalSheet, { backgroundColor: theme.card }]}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>تحديث أسعار الصرف</Text>
                <Text style={[styles.modalSub, { color: theme.textSecondary }]}>أدخل سعر صرف الدولار مقابل العملات المحلية</Text>
                <View style={styles.rateInputBox}>
                  <Text style={[styles.rateLabel, { color: theme.text }]}>1 دولار أمريكي =</Text>
                  <View style={styles.inputRow}>
                    <TextInput style={[styles.rateInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} keyboardType="numeric" value={tempRates.usdToTry} onChangeText={(v) => setTempRates({ ...tempRates, usdToTry: v })} />
                    <Text style={[styles.rateUnit, { color: theme.textSecondary }]}>ليرة تركية (TL)</Text>
                  </View>
                </View>
                <View style={styles.rateInputBox}>
                  <Text style={[styles.rateLabel, { color: theme.text }]}>1 دولار أمريكي =</Text>
                  <View style={styles.inputRow}>
                    <TextInput style={[styles.rateInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]} keyboardType="numeric" value={tempRates.usdToSyp} onChangeText={(v) => setTempRates({ ...tempRates, usdToSyp: v })} />
                    <Text style={[styles.rateUnit, { color: theme.textSecondary }]}>ليرة سورية (LS)</Text>
                  </View>
                </View>
                <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.primary }]} onPress={handleUpdateRates}><Check size={20} color="#fff" /><Text style={styles.confirmBtnText}>حفظ الأسعار</Text></TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const BreakdownSection = ({ label, value, curr, icon, theme, isNegative, items, isExpanded, onToggle, hideToggle }) => (
  <View style={[styles.sectionWrapper, { borderBottomColor: theme.border }]}>
    <TouchableOpacity style={styles.breakdownRow} onPress={onToggle} activeOpacity={hideToggle ? 1 : 0.7}>
      <View style={styles.breakdownRowLeft}>
        <Text style={[styles.breakdownRowValue, { color: isNegative ? '#F43F5E' : theme.text }]}>{(value || 0).toLocaleString()} {curr}</Text>
        {!hideToggle && (isExpanded ? <ChevronUp size={16} color={theme.textSecondary} /> : <ChevronDown size={16} color={theme.textSecondary} />)}
      </View>
      <View style={styles.breakdownRowRight}>
        <View style={styles.breakdownIcon}>{icon}</View>
        <Text style={[styles.breakdownRowLabel, { color: theme.text }]}>{label}</Text>
      </View>
    </TouchableOpacity>
    {isExpanded && items && items.length > 0 && (
      <View style={[styles.expandedContent, { backgroundColor: theme.background }]}>
        {items.map((item, idx) => (
          <View key={idx} style={styles.expandedItem}>
            <Text style={[styles.expandedItemValue, { color: isNegative ? '#F43F5E' : theme.textSecondary }]}>{(item.val || 0).toLocaleString()} {curr}</Text>
            <Text style={[styles.expandedItemLabel, { color: theme.textSecondary }]}>{item.name}</Text>
          </View>
        ))}
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroCard: { margin: SIZES.padding, borderRadius: 32, overflow: 'hidden', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12 },
  heroGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: '#1E1B4B' },
  heroContent: { padding: 24, alignItems: 'center' },
  heroHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 15 },
  heroLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' },
  rateBtn: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 5 },
  rateBtnText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  heroAmount: { color: '#fff', fontSize: 36, fontWeight: 'bold', marginBottom: 20 },
  multiCurrencyRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 25 },
  currBadge: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, flexDirection: 'row-reverse', alignItems: 'center' },
  heroSubLabel: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  heroStats: { flexDirection: 'row-reverse', width: '100%', justifyContent: 'space-around', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 20, padding: 15 },
  heroStatItem: { flexDirection: 'row-reverse', alignItems: 'center' },
  heroStatLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 10 },
  heroStatValue: { fontSize: 15, fontWeight: 'bold' },
  heroDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.1)' },
  
  rateInfoRow: { marginHorizontal: SIZES.padding, marginTop: -10, marginBottom: 20, padding: 10, borderRadius: 12, borderWidth: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8 },
  rateInfoText: { fontSize: 12, fontWeight: '600' },

  section: { marginBottom: 25 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginHorizontal: SIZES.padding, marginBottom: 15, textAlign: 'right' },
  accountCard: { width: 150, height: 160, padding: 16, borderRadius: 24 },
  accountCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  accountCardCurrency: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 'bold' },
  accountIconBg: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 12 },
  accountCardName: { color: '#fff', fontSize: 15, fontWeight: 'bold', marginBottom: 5, textAlign: 'right' },
  accountCardBalance: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  accountTrend: { marginTop: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-end' },
  
  txCard: { marginHorizontal: SIZES.padding, borderRadius: 24, padding: 10, borderWidth: 1 },
  txRow: { flexDirection: 'row-reverse', alignItems: 'center', padding: 15, borderBottomWidth: 1 },
  txDelete: { marginLeft: 10 },
  txInfo: { flex: 1, alignItems: 'flex-end', marginRight: 15 },
  txCategory: { fontSize: 15, fontWeight: 'bold' },
  txMeta: { fontSize: 11, marginTop: 2 },
  txIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txAmount: { fontSize: 16, fontWeight: 'bold' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { marginTop: 10, fontSize: 14 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  
  sectionWrapper: { borderBottomWidth: 1 },
  breakdownRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 18, alignItems: 'center' },
  breakdownRowLeft: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  breakdownRowRight: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  breakdownIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.03)', justifyContent: 'center', alignItems: 'center' },
  breakdownRowLabel: { fontSize: 15, fontWeight: '600' },
  breakdownRowValue: { fontSize: 16, fontWeight: 'bold' },
  
  expandedContent: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 15, marginBottom: 15 },
  expandedItem: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 8 },
  expandedItemLabel: { fontSize: 13, fontWeight: '500' },
  expandedItemValue: { fontSize: 13, fontWeight: 'bold' },

  breakdownTotal: { marginTop: 10, paddingTop: 20, borderTopWidth: 2, alignItems: 'center' },
  totalLabel: { fontSize: 14, marginBottom: 5 },
  totalValue: { fontSize: 24, fontWeight: 'bold' },

  rateInputBox: { marginBottom: 20 },
  rateLabel: { fontSize: 14, fontWeight: 'bold', textAlign: 'right', marginBottom: 10 },
  inputRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  rateInput: { flex: 1, height: 50, borderRadius: 15, borderWidth: 1, paddingHorizontal: 15, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  rateUnit: { fontSize: 14, fontWeight: '600' },
  confirmBtn: { height: 55, borderRadius: 18, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 10 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  // Welcome Alert Modal Styles
  welcomeOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  welcomeBox: { width: '100%', borderRadius: 35, padding: 30, alignItems: 'center', elevation: 20 },
  welcomeIconBg: { width: 90, height: 90, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  welcomeTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  welcomeDesc: { fontSize: 15, textAlign: 'center', lineHeight: 24, marginBottom: 30, paddingHorizontal: 10 },
  welcomeActions: { width: '100%', gap: 12 },
  welcomeBtn: { height: 60, borderRadius: 20, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 10 },
  welcomeBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  welcomeLaterBtn: { height: 50, justifyContent: 'center', alignItems: 'center' },
  welcomeLaterText: { fontSize: 14, fontWeight: '600' },
});

export default DashboardScreen;
