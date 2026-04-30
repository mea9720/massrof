import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Animated,
  TouchableOpacity, Dimensions, StatusBar, SafeAreaView
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import { 
  Wallet, Coins, History, ShieldCheck, 
  ArrowRight, CheckCircle2, LayoutDashboard, PlusCircle,
  Briefcase, User
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'أهلاً بك في مصروف',
    description: 'رفيقك الذكي لإدارة أموالك وحساباتك بكل سهولة ويسر.',
    Icon: Wallet,
    color: '#3B82F6'
  },
  {
    id: '2',
    title: 'تعدد العملات',
    description: 'تابع أرصدتك بـ ($) والدولار والليرة التركية والسورية في مكان واحد.',
    Icon: Coins,
    color: '#10B981'
  },
  {
    id: '3',
    title: 'إدارة الديون والزبائن',
    description: 'سجل ديونك وحصّلها بذكاء، مع متابعة دقيقة لكل زبون.',
    Icon: History,
    color: '#F59E0B'
  },
  {
    id: '4', // This will be the selection slide
    title: 'كيف ستستخدم التطبيق؟',
    description: 'اختر الوضع الذي يناسب احتياجك (يمكنك تغييره لاحقاً من الإعدادات).',
    Icon: LayoutDashboard,
    color: '#8B5CF6'
  }
];

const OnboardingScreen = () => {
  const { completeOnboarding, isDarkMode, setUserType, userType } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef(null);

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems[0]) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const scrollTo = () => {
    if (currentIndex < SLIDES.length - 1) {
      slidesRef.current.scrollToIndex({ index: currentIndex + 1 });
    }
  };

  const handleFinish = (type) => {
    setUserType(type);
    completeOnboarding();
  };

  const Slide = ({ item, index }) => {
    const Icon = item.Icon;
    const isLast = index === SLIDES.length - 1;

    return (
      <View style={[styles.slide, { width }]}>
        <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
          <Icon size={120} color={item.color} strokeWidth={1.5} />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{item.description}</Text>
        </View>

        {isLast && (
          <View style={styles.selectionRow}>
            <TouchableOpacity 
              style={[styles.typeCard, { borderColor: theme.border, backgroundColor: theme.card }]}
              onPress={() => handleFinish('business')}
            >
              <View style={[styles.typeIconBg, { backgroundColor: '#3B82F620' }]}>
                <Briefcase size={28} color="#3B82F6" />
              </View>
              <Text style={[styles.typeName, { color: theme.text }]}>إدارة أعمال</Text>
              <Text style={styles.typeDesc}>محلات، ديون، رصيد</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.typeCard, { borderColor: theme.border, backgroundColor: theme.card }]}
              onPress={() => handleFinish('personal')}
            >
              <View style={[styles.typeIconBg, { backgroundColor: '#10B98120' }]}>
                <User size={28} color="#10B981" />
              </View>
              <Text style={[styles.typeName, { color: theme.text }]}>استخدام شخصي</Text>
              <Text style={styles.typeDesc}>مصاريف يومية بسيطة</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      <View style={{ flex: 3 }}>
        <FlatList
          data={SLIDES}
          renderItem={({ item, index }) => <Slide item={item} index={index} />}
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          bounces={false}
          keyExtractor={(item) => item.id}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: false,
          })}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={viewConfig}
          ref={slidesRef}
          inverted // Keep RTL feel
        />
      </View>

      <View style={styles.footer}>
        {/* Pagination */}
        <View style={styles.pagination}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 20, 10],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View 
                key={i} 
                style={[styles.dot, { width: dotWidth, opacity, backgroundColor: theme.primary }]} 
              />
            );
          })}
        </View>

        {/* Button - only show if NOT on the last slide */}
        {currentIndex < SLIDES.length - 1 && (
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.primary }]} 
            onPress={scrollTo}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>التالي</Text>
            <ArrowRight size={20} color="#fff" style={{marginRight: 10, transform: [{scaleX: -1}]}} />
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  slide: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  iconContainer: { width: 200, height: 200, borderRadius: 100, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  textContainer: { alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  description: { fontSize: 14, textAlign: 'center', lineHeight: 22, paddingHorizontal: 30 },
  footer: { height: height * 0.2, justifyContent: 'space-between', paddingHorizontal: 40, width: '100%', paddingBottom: 30 },
  pagination: { flexDirection: 'row', height: 40, justifyContent: 'center', alignItems: 'center', gap: 8 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 2 },
  button: { height: 55, borderRadius: 20, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  // Selection Slide Styles
  selectionRow: { flexDirection: 'row-reverse', gap: 15, marginTop: 20, width: '100%', paddingHorizontal: 10 },
  typeCard: { flex: 1, padding: 20, borderRadius: 25, borderWidth: 1, alignItems: 'center', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5 },
  typeIconBg: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  typeName: { fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  typeDesc: { fontSize: 10, color: '#94A3B8', textAlign: 'center' }
});

export default OnboardingScreen;
