import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';

const FinanceContext = createContext();

const STORAGE_KEYS = [
  '@transactions', '@debts', '@customers', '@accounts', 
  '@categories', '@isDarkMode', '@userType', '@systemBalance', 
  '@recharges', '@exchangeRates', '@transfers', '@isFirstTime', 
  '@showRechargeSection', '@hasSeenWelcomeAlert'
];

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [debts, setDebts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [accounts, setAccounts] = useState([
    { id: '1', name: 'شام كاش (USD)', currency: 'USD', type: 'cash' },
    { id: '2', name: 'شام كاش (SYP)', currency: 'SYP', type: 'cash' },
    { id: '3', name: 'بنك تركي', currency: 'TRY', type: 'bank' },
  ]);
  const [categories, setCategories] = useState({
    income: ['مبيع رصيد', 'دفعة دين', 'أرباح', 'أخرى'],
    expense: ['شراء رصيد', 'دفع دين', 'إيجار', 'كهرباء', 'إنترنت', 'أخرى'],
  });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isRTL, setIsRTL] = useState(true);
  const [userType, setUserType] = useState('business');
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [hasSeenWelcomeAlert, setHasSeenWelcomeAlert] = useState(false);
  const [showRechargeSection, setShowRechargeSection] = useState(true);
  const [loading, setLoading] = useState(true);
  const [systemBalance, setSystemBalance] = useState(0);
  const [rechargeTransactions, setRechargeTransactions] = useState([]);
  const [exchangeRates, setExchangeRates] = useState({ usdToTry: 34, usdToSyp: 15000 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const results = await Promise.all(STORAGE_KEYS.map(key => AsyncStorage.getItem(key)));
      
      const [
        savedTransactions, savedDebts, savedCustomers, 
        savedAccounts, savedCategories, savedTheme, 
        savedUserType, savedSystemBalance, 
        savedRecharges, savedRates, savedTransfers,
        savedFirstTime, savedShowRecharge, savedSeenAlert
      ] = results;

      if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
      if (savedDebts) setDebts(JSON.parse(savedDebts));
      if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
      if (savedAccounts) setAccounts(JSON.parse(savedAccounts));
      if (savedCategories) setCategories(JSON.parse(savedCategories));
      if (savedTheme) setIsDarkMode(JSON.parse(savedTheme));
      if (savedUserType) setUserType(savedUserType);
      if (savedSystemBalance) setSystemBalance(parseFloat(savedSystemBalance));
      if (savedRecharges) setRechargeTransactions(JSON.parse(savedRecharges));
      if (savedRates) setExchangeRates(JSON.parse(savedRates));
      if (savedTransfers) setTransfers(JSON.parse(savedTransfers));
      if (savedFirstTime) setIsFirstTime(JSON.parse(savedFirstTime));
      if (savedShowRecharge) setShowRechargeSection(JSON.parse(savedShowRecharge));
      if (savedSeenAlert) setHasSeenWelcomeAlert(JSON.parse(savedSeenAlert));
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (key, value) => {
    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      await AsyncStorage.setItem(key, stringValue);
    } catch (e) {
      console.error('Failed to save data', e);
    }
  };

  // ── Backup & Restore Logic ──
  const createBackup = async () => {
    try {
      const backupData = {};
      const results = await Promise.all(STORAGE_KEYS.map(async key => {
        const val = await AsyncStorage.getItem(key);
        backupData[key] = val;
      }));

      const backupString = JSON.stringify(backupData);
      const fileName = `massrof_backup_${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, backupString);
      await Sharing.shareAsync(fileUri);
      return true;
    } catch (error) {
      console.error('Backup failed', error);
      return false;
    }
  };

  const restoreBackup = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
      if (result.canceled) return false;

      const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
      const backupData = JSON.parse(fileContent);

      // Validate basic structure
      if (!backupData['@transactions'] && !backupData['@accounts']) {
        throw new Error('Invalid backup file');
      }

      // Save all keys to AsyncStorage
      await Promise.all(Object.entries(backupData).map(([key, value]) => {
        if (value !== null) return AsyncStorage.setItem(key, value);
      }));

      Alert.alert('تمت الاستعادة بنجاح', 'يجب إعادة تشغيل التطبيق لتطبيق التغييرات الجديدة.');
      loadData(); // Reload current state
      return true;
    } catch (error) {
      console.error('Restore failed', error);
      Alert.alert('فشل الاستعادة', 'تأكد من اختيار ملف نسخة احتياطية صحيح خاص بتطبيق مصروف.');
      return false;
    }
  };

  const completeOnboarding = () => {
    setIsFirstTime(false);
    saveData('@isFirstTime', false);
  };

  const markAlertAsSeen = () => {
    setHasSeenWelcomeAlert(true);
    saveData('@hasSeenWelcomeAlert', true);
  };

  const toggleRechargeSection = (enabled) => {
    setShowRechargeSection(enabled);
    saveData('@showRechargeSection', enabled);
  };

  const addTransaction = (data) => {
    setTransactions(prev => {
      const newTransaction = { ...data, id: uuid.v4(), date: new Date().toISOString() };
      const updated = [newTransaction, ...prev];
      saveData('@transactions', updated);
      return updated;
    });
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveData('@transactions', updated);
      return updated;
    });
  };

  const addRecharge = (data) => {
    setRechargeTransactions(prev => {
      const newTx = { ...data, id: uuid.v4(), date: new Date().toISOString() };
      const updated = [newTx, ...prev];
      saveData('@recharges', updated);
      return updated;
    });
  };

  const deleteRecharge = (id) => {
    setRechargeTransactions(prev => {
      const updated = prev.filter(tx => tx.id !== id);
      saveData('@recharges', updated);
      return updated;
    });
  };

  const addDebt = (data) => {
    setDebts(prev => {
      const newDebt = { 
        ...data, 
        id: uuid.v4(), 
        date: new Date().toISOString(), 
        status: 'pending',
        initialAmount: data.amount 
      };
      const updated = [newDebt, ...prev];
      saveData('@debts', updated);
      return updated;
    });
  };

  const settleDebt = (debtId, accountId, paidAmount) => {
    setDebts(prev => {
      const updated = prev.map(d => {
        if (d.id === debtId) {
          const remaining = d.amount - paidAmount;
          const newStatus = remaining <= 0 ? 'paid' : 'partially_paid';
          addTransaction({
            amount: paidAmount,
            type: 'income',
            category: 'دفعة دين',
            accountId: accountId,
            currency: d.currency,
            note: `دفعة من دين ${d.name}`
          });
          return { ...d, amount: Math.max(0, remaining), status: newStatus };
        }
        return d;
      });
      saveData('@debts', updated);
      return updated;
    });
  };

  const deleteDebt = (id) => {
    setDebts(prev => {
      const updated = prev.filter(d => d.id !== id);
      saveData('@debts', updated);
      return updated;
    });
  };

  const addCustomer = (name, phone) => {
    if (customers.some(c => c.name === name)) return false;
    setCustomers(prev => {
      const newCustomer = { id: uuid.v4(), name, phone };
      const updated = [newCustomer, ...prev];
      saveData('@customers', updated);
      return updated;
    });
    return true;
  };

  const updateCustomer = (id, name, phone) => {
    setCustomers(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, name, phone } : c);
      saveData('@customers', updated);
      return updated;
    });
  };

  const deleteCustomer = (id) => {
    setCustomers(prev => {
      const updated = prev.filter(c => c.id !== id);
      saveData('@customers', updated);
      return updated;
    });
  };

  const updateSystemBalance = (newBalance) => {
    setSystemBalance(newBalance);
    saveData('@systemBalance', newBalance.toString());
  };

  const addTransfer = (data) => {
    setTransfers(prev => {
      const newTransfer = { ...data, id: uuid.v4(), date: new Date().toISOString() };
      const updated = [newTransfer, ...prev];
      saveData('@transfers', updated);
      return updated;
    });
  };

  const deleteTransfer = (id) => {
    setTransfers(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveData('@transfers', updated);
      return updated;
    });
  };

  const addAccount = (name, currency, type = 'cash') => {
    setAccounts(prev => {
      const newAccount = { id: uuid.v4(), name, currency, type };
      const updated = [...prev, newAccount];
      saveData('@accounts', updated);
      return updated;
    });
  };

  const deleteAccount = (id) => {
    setAccounts(prev => {
      const updated = prev.filter(a => a.id !== id);
      saveData('@accounts', updated);
      return updated;
    });
  };

  const addCategory = (type, name) => {
    setCategories(prev => {
      if (prev[type].includes(name)) return prev;
      const updated = { ...prev, [type]: [...prev[type], name] };
      saveData('@categories', updated);
      return updated;
    });
  };

  const deleteCategory = (type, name) => {
    setCategories(prev => {
      const updated = { ...prev, [type]: prev[type].filter(c => c !== name) };
      saveData('@categories', updated);
      return updated;
    });
  };

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      saveData('@isDarkMode', next);
      return next;
    });
  };

  const updateExchangeRates = (newRates) => {
    setExchangeRates(newRates);
    saveData('@exchangeRates', newRates);
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions, addTransaction, deleteTransaction,
        debts, addDebt, deleteDebt, settleDebt,
        customers, addCustomer, updateCustomer, deleteCustomer,
        loading,
        isDarkMode, toggleTheme,
        isFirstTime, completeOnboarding,
        hasSeenWelcomeAlert, markAlertAsSeen,
        showRechargeSection, toggleRechargeSection,
        userType, setUserType,
        systemBalance, updateSystemBalance,
        rechargeTransactions, addRecharge, deleteRecharge,
        exchangeRates, updateExchangeRates,
        accounts, addAccount, deleteAccount,
        transfers, addTransfer, deleteTransfer,
        categories, addCategory, deleteCategory,
        createBackup, restoreBackup
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
