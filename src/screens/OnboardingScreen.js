import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Image, SafeAreaView } from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS } from '../constants/theme';
import { Briefcase, User, Check, Zap, ShoppingBag, CreditCard, PieChart } from 'lucide-react-native';

const OnboardingScreen = () => {
  const { setUserType, isDarkMode } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const handleSelect = (type) => {
    setUserType(type);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <View style={[styles.logoBg, { backgroundColor: theme.primary }]}>
          <Zap size={40} color="#fff" />
        </View>
        <Text style={[styles.welcome, { color: theme.text }]}>مرحباً بك في مصروف</Text>
        <Text style={[styles.subWelcome, { color: theme.textSecondary }]}>اختر نوع استخدامك المفضل للبدء</Text>
      </View>

      <View style={styles.optionsContainer}>
        {/* Business Option */}
        <TouchableOpacity 
          style={[styles.optionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => handleSelect('business')}
          activeOpacity={0.7}
        >
          <View style={[styles.iconCircle, { backgroundColor: theme.primaryLight }]}>
            <Briefcase size={32} color={theme.primary} />
          </View>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionTitle, { color: theme.text }]}>محل تجاري / عمل خاص</Text>
            <Text style={[styles.optionDesc, { color: theme.textSecondary }]}>إدارة مبيعات، زبائن، شحن رصيد، وديون شاملة.</Text>
            
            <View style={styles.featuresRow}>
              <FeatureTag icon={ShoppingBag} text="طلبات" theme={theme} />
              <FeatureTag icon={Zap} text="شحن" theme={theme} />
              <FeatureTag icon={CreditCard} text="ديون" theme={theme} />
            </View>
          </View>
          <View style={styles.arrowBg}>
            <Check size={20} color={theme.primary} />
          </View>
        </TouchableOpacity>

        {/* Personal Option */}
        <TouchableOpacity 
          style={[styles.optionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => handleSelect('personal')}
          activeOpacity={0.7}
        >
          <View style={[styles.iconCircle, { backgroundColor: COLORS.light.successLight }]}>
            <User size={32} color={COLORS.light.success} />
          </View>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionTitle, { color: theme.text }]}>استخدام شخصي</Text>
            <Text style={[styles.optionDesc, { color: theme.textSecondary }]}>تتبع مصاريفك اليومية، دخلك، وديونك الشخصية فقط.</Text>
            
            <View style={styles.featuresRow}>
              <FeatureTag icon={PieChart} text="تقارير" theme={theme} />
              <FeatureTag icon={CreditCard} text="ديون" theme={theme} />
            </View>
          </View>
          <View style={styles.arrowBg}>
            <Check size={20} color={COLORS.light.success} />
          </View>
        </TouchableOpacity>
      </View>

      <Text style={[styles.footerText, { color: theme.textSecondary }]}>
        يمكنك تغيير هذا الخيار لاحقاً من الإعدادات
      </Text>
    </SafeAreaView>
  );
};

const FeatureTag = ({ icon: Icon, text, theme }) => (
  <View style={[styles.tag, { backgroundColor: theme.background }]}>
    <Icon size={12} color={theme.textSecondary} />
    <Text style={[styles.tagText, { color: theme.textSecondary }]}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  header: { alignItems: 'center', marginTop: 60, marginBottom: 40 },
  logoBg: { width: 80, height: 80, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  welcome: { fontSize: 26, fontWeight: 'bold', marginBottom: 8 },
  subWelcome: { fontSize: 15, textAlign: 'center' },
  
  optionsContainer: { gap: 20 },
  optionCard: {
    flexDirection: 'row-reverse',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  iconCircle: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  optionInfo: { flex: 1, marginRight: 16, alignItems: 'flex-end' },
  optionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  optionDesc: { fontSize: 12, textAlign: 'right', marginBottom: 12 },
  
  featuresRow: { flexDirection: 'row-reverse', gap: 6 },
  tag: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 10, fontWeight: '600' },
  
  arrowBg: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.05)', justifyContent: 'center', alignItems: 'center' },
  
  footerText: { textAlign: 'center', marginTop: 'auto', marginBottom: 20, fontSize: 12 },
});

export default OnboardingScreen;
