import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TouchableWithoutFeedback, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Home, PlusCircle, PieChart, Settings as SettingsIcon,
  CreditCard, ShoppingBag, Users, MoreVertical, X, Zap
} from 'lucide-react-native';

import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';

import DashboardScreen from '../screens/DashboardScreen';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import DebtsScreen from '../screens/DebtsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OrderScreen from '../screens/OrderScreen';
import CustomersScreen from '../screens/CustomersScreen';
import RechargeScreen from '../screens/RechargeScreen';
import OnboardingScreen from '../screens/OnboardingScreen';

const Tab = createBottomTabNavigator();

// Premium Top Dropdown Menu
const TopMoreMenu = ({ navigation, theme, userType, showRechargeSection }) => {
  const [visible, setVisible] = useState(false);

  let moreTabs = [
    { name: 'Settings', label: 'الإعدادات', Icon: SettingsIcon, description: 'تخصيص التطبيق والمظهر' },
  ];

  if (userType === 'business') {
    moreTabs.unshift({ name: 'Reports', label: 'التقارير', Icon: PieChart, description: 'تحليل الأداء المالي' });
    
    // If recharge is shown in tab bar, put Orders in More menu
    // If recharge is NOT shown in tab bar, Orders IS in tab bar, so maybe hide it from More or keep it for easy access
    if (showRechargeSection) {
      moreTabs.unshift({ name: 'Orders', label: 'الطلبات', Icon: ShoppingBag, description: 'إدارة طلبات المبيعات' });
    } else {
      moreTabs.unshift({ name: 'Recharge', label: 'الرصيد وألعاب', Icon: Zap, description: 'نظام شحن الرصيد' });
    }
  }

  const go = (name) => {
    setVisible(false);
    navigation.navigate(name);
  };

  return (
    <View>
      <TouchableOpacity 
        onPress={() => setVisible(true)} 
        style={[styles.moreTopButton, { backgroundColor: theme.primaryLight }]}
        activeOpacity={0.7}
      >
        <MoreVertical size={20} color={theme.primary} />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.dropdownOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.dropdownMenu, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.dropdownHeader}>
                  <Text style={[styles.dropdownTitle, { color: theme.text }]}>القائمة الإضافية</Text>
                  <TouchableOpacity onPress={() => setVisible(false)}>
                    <X size={20} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                
                {moreTabs.map(({ name, label, Icon, description }, index) => (
                  <TouchableOpacity
                    key={name}
                    style={[
                      styles.dropdownItem,
                      { borderBottomColor: theme.border },
                      index === moreTabs.length - 1 && { borderBottomWidth: 0 }
                    ]}
                    onPress={() => go(name)}
                    activeOpacity={0.6}
                  >
                    <View style={styles.dropdownItemText}>
                      <Text style={[styles.dropdownLabel, { color: theme.text }]}>{label}</Text>
                      <Text style={[styles.dropdownDesc, { color: theme.textSecondary }]}>{description}</Text>
                    </View>
                    <View style={[styles.dropdownIconBg, { backgroundColor: theme.primary + '10' }]}>
                      <Icon size={20} color={theme.primary} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

// Custom Tab Bar with Dynamic Center Add Button
const CustomTabBar = ({ state, descriptors, navigation, theme, userType, showRechargeSection }) => {
  const insets = useSafeAreaInsets();
  
  let mainTabs = [];
  
  if (userType === 'business') {
    mainTabs = [
      { name: 'Dashboard', label: 'الرئيسية', Icon: Home },
      showRechargeSection 
        ? { name: 'Recharge', label: 'رصيد', Icon: Zap }
        : { name: 'Orders', label: 'الطلبات', Icon: ShoppingBag },
      { name: 'Add', label: 'إضافة', Icon: PlusCircle, isMain: true },
      { name: 'Customers', label: 'الزبائن', Icon: Users },
      { name: 'Debts', label: 'الديون', Icon: CreditCard },
    ];
  } else {
    mainTabs = [
      { name: 'Dashboard', label: 'الرئيسية', Icon: Home },
      { name: 'Reports', label: 'التقارير', Icon: PieChart },
      { name: 'Add', label: 'إضافة', Icon: PlusCircle, isMain: true },
      { name: 'Debts', label: 'الديون', Icon: CreditCard },
      { name: 'Settings', label: 'إعدادات', Icon: SettingsIcon },
    ];
  }

  return (
    <View style={[
      styles.tabBarContainer, 
      { 
        backgroundColor: theme.card, 
        borderTopColor: theme.border,
        paddingBottom: insets.bottom > 0 ? insets.bottom + 5 : 15,
        height: (insets.bottom > 0 ? insets.bottom + 5 : 15) + 60
      }
    ]}>
      {mainTabs.map((tab, index) => {
        const isFocused = state.index === state.routes.findIndex(r => r.name === tab.name);
        
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: state.routes.find(r => r.name === tab.name)?.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(tab.name);
          }
        };

        if (tab.isMain) {
          return (
            <TouchableOpacity
              key="add-btn"
              onPress={onPress}
              style={styles.mainAddButtonContainer}
              activeOpacity={0.8}
            >
              <View style={[styles.mainAddButton, { shadowColor: theme.primary }]}>
                <PlusCircle size={32} color="#fff" />
              </View>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={tab.name}
            onPress={onPress}
            style={styles.tabItem}
            activeOpacity={0.7}
          >
            <tab.Icon 
              size={22} 
              color={isFocused ? theme.primary : theme.textSecondary} 
              strokeWidth={isFocused ? 2.5 : 2}
            />
            <Text style={[
              styles.tabLabel, 
              { color: isFocused ? theme.primary : theme.textSecondary, fontWeight: isFocused ? 'bold' : '500' }
            ]}>
              {tab.label}
            </Text>
            {isFocused && <View style={[styles.activeIndicator, { backgroundColor: theme.primary }]} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export function AppNavigatorContent() {
  const { isDarkMode, userType, loading, showRechargeSection, isFirstTime } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  if (loading) return null;

  if (isFirstTime) {
    return <OnboardingScreen />;
  }

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} theme={theme} userType={userType} showRechargeSection={showRechargeSection} />}
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: theme.background,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
          color: theme.text,
        },
        headerTitleAlign: 'center',
        headerRight: () => (
          <TopMoreMenu 
            navigation={navigation} 
            theme={theme} 
            userType={userType} 
            showRechargeSection={showRechargeSection} 
          />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'الرئيسية' }} />
      <Tab.Screen name="Orders" component={OrderScreen} options={{ title: 'الطلبات' }} />
      <Tab.Screen name="Recharge" component={RechargeScreen} options={{ title: 'الرصيد وألعاب' }} />
      <Tab.Screen name="Add" component={AddTransactionScreen} options={{ title: 'إضافة معاملة' }} />
      <Tab.Screen name="Customers" component={CustomersScreen} options={{ title: 'الزبائن' }} />
      <Tab.Screen name="Debts" component={DebtsScreen} options={{ title: 'الديون' }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: 'التقارير' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'الإعدادات' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigatorContent />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  // Top Button
  moreTopButton: {
    marginRight: 16,
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Dropdown Modal
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 16,
  },
  dropdownMenu: {
    width: 240,
    borderRadius: 20,
    borderWidth: 1,
    padding: 8,
    elevation: 10,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  dropdownHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  dropdownTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  dropdownItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
  },
  dropdownIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  dropdownItemText: {
    flex: 1,
    alignItems: 'flex-end',
  },
  dropdownLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  dropdownDesc: {
    fontSize: 11,
    marginTop: 2,
  },

  // Tab Bar
  tabBarContainer: {
    flexDirection: 'row-reverse',
    borderTopWidth: 1,
    paddingTop: 12,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 4,
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  mainAddButtonContainer: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
    width: 70,
  },
  mainAddButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366F1', // Primary color
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
});
