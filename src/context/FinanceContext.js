import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import { I18nManager } from 'react-native';

const FinanceContext = createContext();

export const useFinance = () => useContext(FinanceContext);

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [debts, setDebts] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([
    { id: '1', name: 'شام كاش (USD)', currency: 'USD' },
    { id: '2', name: 'شام كاش (SYP)', currency: 'SYP' },
    { id: '3', name: 'بنك تركي', currency: 'TRY' },
    { id: '4', name: 'كاش دولار', currency: 'USD' },
    { id: '5', name: 'كاش تركي', currency: 'TRY' },
    { id: '6', name: 'كاش سوري', currency: 'SYP' }
  ]);
  const [categories, setCategories] = useState({
    expense: ['طعام', 'مواصلات', 'فواتير', 'ترفيه', 'صحة', 'تسوق'],
    income: ['راتب', 'عمل حر', 'استثمار', 'هدية'],
  });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isRTL, setIsRTL] = useState(true); // Default to Arabic/RTL
  const [pin, setPinState] = useState(null);
  const [isPinEnabled, setIsPinEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userType, setUserTypeState] = useState(null); // 'business' or 'personal'
  const [systemBalance, setSystemBalance] = useState(0); // TRY balance for recharge system
  const [rechargeTransactions, setRechargeTransactions] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedTransactions = await AsyncStorage.getItem('@transactions');
      const storedDebts = await AsyncStorage.getItem('@debts');
      const storedTransfers = await AsyncStorage.getItem('@transfers');
      const storedAccounts = await AsyncStorage.getItem('@accounts');
      const storedCustomers = await AsyncStorage.getItem('@customers');
      const storedCategories = await AsyncStorage.getItem('@categories');
      const storedTheme = await AsyncStorage.getItem('@theme');
      const storedPin = await AsyncStorage.getItem('@pin');
      const storedPinEnabled = await AsyncStorage.getItem('@pinEnabled');
      const storedSystemBalance = await AsyncStorage.getItem('@systemBalance');
      const storedRecharges = await AsyncStorage.getItem('@recharges');
      const storedUserType = await AsyncStorage.getItem('@userType');

      if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
      if (storedDebts) setDebts(JSON.parse(storedDebts));
      if (storedTransfers) setTransfers(JSON.parse(storedTransfers));
      if (storedAccounts) setAccounts(JSON.parse(storedAccounts));
      if (storedCustomers) setCustomers(JSON.parse(storedCustomers));
      if (storedCategories) setCategories(JSON.parse(storedCategories));
      if (storedTheme) setIsDarkMode(storedTheme === 'dark');
      if (storedPin) setPinState(storedPin);
      if (storedPinEnabled) setIsPinEnabled(storedPinEnabled === 'true');
      if (storedSystemBalance) setSystemBalance(parseFloat(storedSystemBalance));
      if (storedRecharges) setRechargeTransactions(JSON.parse(storedRecharges));
      if (storedUserType) setUserTypeState(storedUserType);
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  };

  const addCustomer = (name, phone = '') => {
    const newCustomer = { id: uuid.v4(), name, phone };
    const updated = [...customers, newCustomer];
    setCustomers(updated);
    saveData('@customers', updated);
  };

  const deleteCustomer = (id) => {
    const updated = customers.filter(c => c.id !== id);
    setCustomers(updated);
    saveData('@customers', updated);
  };

  const updateSystemBalance = (newBalance) => {
    setSystemBalance(newBalance);
    saveData('@systemBalance', newBalance.toString());
  };

  const addRecharge = (data) => {
    // data: { customerName, appName, amount (TRY), paymentType, accountId, note }
    const newRecharge = {
      ...data,
      id: uuid.v4(),
      date: new Date().toISOString(),
      status: 'completed',
    };
    const updated = [newRecharge, ...rechargeTransactions];
    setRechargeTransactions(updated);
    saveData('@recharges', updated);

    // Deduct from system balance
    const newBal = systemBalance - parseFloat(data.amount);
    updateSystemBalance(newBal < 0 ? 0 : newBal);
  };

  const deleteRecharge = (id) => {
    const updated = rechargeTransactions.filter(r => r.id !== id);
    setRechargeTransactions(updated);
    saveData('@recharges', updated);
  };

  const saveData = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch (e) {
      console.error('Failed to save data', e);
    }
  };

  const setPin = (newPin) => {
    setPinState(newPin);
    saveData('@pin', newPin);
  };

  const togglePin = (enabled) => {
    setIsPinEnabled(enabled);
    saveData('@pinEnabled', enabled ? 'true' : 'false');
  };

  const setUserType = (type) => {
    setUserTypeState(type);
    saveData('@userType', type);
  };

  const addTransaction = (data) => {
    const newTransaction = {
      ...data,
      id: uuid.v4(),
      date: data.date || new Date().toISOString(),
      currency: data.currency || 'USD',
      accountId: data.accountId || '1',
    };
    const updatedTransactions = [newTransaction, ...transactions];
    setTransactions(updatedTransactions);
    saveData('@transactions', updatedTransactions);
  };

  const deleteTransaction = (id) => {
    const updatedTransactions = transactions.filter(t => t.id !== id);
    setTransactions(updatedTransactions);
    saveData('@transactions', updatedTransactions);
  };

  const addTransfer = (data) => {
    const newTransfer = {
      ...data,
      id: uuid.v4(),
      date: new Date().toISOString(),
    };
    const updatedTransfers = [newTransfer, ...transfers];
    setTransfers(updatedTransfers);
    saveData('@transfers', updatedTransfers);
  };

  const deleteTransfer = (id) => {
    const updatedTransfers = transfers.filter(t => t.id !== id);
    setTransfers(updatedTransfers);
    saveData('@transfers', updatedTransfers);
  };

  const addDebt = (data) => {
    const newDebt = {
      ...data,
      id: uuid.v4(),
      date: new Date().toISOString(),
      status: 'pending',
      currency: data.currency || 'USD',
      accountId: data.accountId || '1',
    };
    const updatedDebts = [newDebt, ...debts];
    setDebts(updatedDebts);
    saveData('@debts', updatedDebts);
  };

  const deleteDebt = (id) => {
    const updatedDebts = debts.filter(d => d.id !== id);
    setDebts(updatedDebts);
    saveData('@debts', updatedDebts);
  };

  const toggleDebtStatus = (id) => {
    const updatedDebts = debts.map(d => 
      d.id === id ? { ...d, status: d.status === 'pending' ? 'paid' : 'pending' } : d
    );
    setDebts(updatedDebts);
    saveData('@debts', updatedDebts);
  };

  const settleDebt = (debtId, accountId, amountPaid) => {
    const debt = debts.find(d => d.id === debtId);
    if (!debt) return;

    const remainingAmount = debt.amount - amountPaid;

    // 1. Update debt: either mark as paid or reduce amount
    const updatedDebts = debts.map(d => {
      if (d.id === debtId) {
        if (remainingAmount <= 0) {
          return { ...d, amount: 0, status: 'paid' };
        } else {
          return { ...d, amount: remainingAmount };
        }
      }
      return d;
    });
    setDebts(updatedDebts);
    saveData('@debts', updatedDebts);

    // 2. Add income transaction
    const account = accounts.find(a => a.id === accountId);
    addTransaction({
      type: 'income',
      amount: amountPaid,
      category: 'تسديد ديون',
      note: `تسديد ${remainingAmount <= 0 ? 'كامل' : 'جزء من'} دين ${debt.name}`,
      currency: account?.currency || debt.currency,
      accountId: accountId,
      date: new Date().toISOString(),
    });
  };

  const addAccount = (name, currency) => {
    const newAccount = { id: uuid.v4(), name, currency };
    const updatedAccounts = [...accounts, newAccount];
    setAccounts(updatedAccounts);
    saveData('@accounts', updatedAccounts);
  };

  const deleteAccount = (id) => {
    const updatedAccounts = accounts.filter(a => a.id !== id);
    setAccounts(updatedAccounts);
    saveData('@accounts', updatedAccounts);
  };

  const addCategory = (type, name) => {
    if (!categories[type].includes(name)) {
      const updatedCategories = {
        ...categories,
        [type]: [...categories[type], name]
      };
      setCategories(updatedCategories);
      saveData('@categories', updatedCategories);
    }
  };

  const deleteCategory = (type, name) => {
    const updatedCategories = {
      ...categories,
      [type]: categories[type].filter(c => c !== name)
    };
    setCategories(updatedCategories);
    saveData('@categories', updatedCategories);
  };

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    AsyncStorage.setItem('@theme', newTheme ? 'dark' : 'light');
  };

  const toggleRTL = async () => {
    const newRTL = !isRTL;
    setIsRTL(newRTL);
    I18nManager.forceRTL(newRTL);
    I18nManager.allowRTL(newRTL);
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        debts,
        transfers,
        accounts,
        categories,
        isDarkMode,
        isRTL,
        pin,
        isPinEnabled,
        customers,
        loading,
        userType,
        systemBalance,
        rechargeTransactions,
        setPin,
        togglePin,
        setUserType,
        addCustomer,
        deleteCustomer,
        updateSystemBalance,
        addRecharge,
        deleteRecharge,
        addTransaction,
        deleteTransaction,
        addTransfer,
        deleteTransfer,
        addDebt,
        deleteDebt,
        toggleDebtStatus,
        settleDebt,
        addAccount,
        deleteAccount,
        addCategory,
        deleteCategory,
        toggleTheme,
        toggleRTL,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};
