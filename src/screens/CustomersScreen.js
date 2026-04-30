import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, StatusBar, Modal, TouchableWithoutFeedback,
  KeyboardAvoidingView, Platform, Animated, ScrollView, Linking
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useFinance } from '../context/FinanceContext';
import { COLORS, SIZES } from '../constants/theme';
import {
  Users, Search, Trash2, Phone, ChevronLeft,
  UserCheck, CreditCard, MessageCircle, Plus, X, UserPlus, Check,
  User, CheckCircle2, FileText, Calendar, ArrowUpRight, ArrowDownRight,
  TrendingDown, Share2, AlertCircle, Edit3
} from 'lucide-react-native';

const CustomersScreen = () => {
  const { customers, deleteCustomer, addCustomer, updateCustomer, debts, transactions, isDarkMode } = useFinance();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  
  const [statementModalVisible, setStatementModalVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '', sub: '', type: 'success' });
  
  // Custom Alert State
  const [alertConfig, setAlertConfig] = useState({ 
    visible: false, 
    title: '', 
    message: '', 
    type: 'warning' // 'warning' or 'error'
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const triggerToast = (message, sub, type = 'success') => {
    setToast({ visible: true, message, sub, type });
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 20, tension: 50, friction: 7, useNativeDriver: true })
    ]).start();
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: -100, duration: 400, useNativeDriver: true })
      ]).start(() => setToast(prev => ({ ...prev, visible: false })));
    }, 3500);
  };

  const getCustomerDebtStats = (customerName) => {
    const customerDebts = debts.filter(d => d.name === customerName && d.status === 'pending');
    const usd = customerDebts.filter(d => d.currency === 'USD').reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
    const try_ = customerDebts.filter(d => d.currency === 'TRY').reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
    const syp = customerDebts.filter(d => d.currency === 'SYP').reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
    return { usd, try_, syp, count: customerDebts.length };
  };

  const sendWhatsAppMessage = (customer) => {
    if (!customer.phone) {
      setAlertConfig({
        visible: true,
        title: 'رقم الهاتف مفقود',
        message: 'يرجى إضافة رقم هاتف لهذا الزبون أولاً (عن طريق زر التعديل 📝) لتتمكن من مراسلته عبر واتساب.',
        type: 'warning'
      });
      return;
    }

    const stats = getCustomerDebtStats(customer.name);
    let message = `السلام عليكم سيد *${customer.name}*،\n\n`;
    message += `كشف حسابك المالي من تطبيق *مصروف*:\n`;
    message += `---------------------------\n`;
    
    let hasDebts = false;
    if (stats.usd > 0) { message += `💰 دولار: *${stats.usd.toLocaleString()}$*\n`; hasDebts = true; }
    if (stats.try_ > 0) { message += `💰 تركي: *${stats.try_.toLocaleString()} TL*\n`; hasDebts = true; }
    if (stats.syp > 0) { message += `💰 سوري: *${stats.syp.toLocaleString()} LS*\n`; hasDebts = true; }
    
    if (!hasDebts) {
      message += `✅ لا توجد ديون مستحقة حالياً. رصيدك صافي.\n`;
    } else {
      message += `---------------------------\n`;
      message += `📅 التاريخ: ${new Date().toLocaleDateString('ar-EG')}\n\n`;
      message += `⚠️ *ملاحظة:* هذا تذكير تلقائي مرسل عبر تطبيق *مصروف* لإدارة الحسابات والديون.\n\n`;
      message += `يرجى مراجعة الحساب في أقرب وقت. شكراً لتعاملكم معنا. 🙏`;
    }

    const cleanPhone = customer.phone.replace(/[^0-9]/g, '');
    const url = `whatsapp://send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
    
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          setAlertConfig({
            visible: true,
            title: 'خطأ في النظام',
            message: 'تطبيق واتساب غير مثبت على هذا الجهاز، أو الرابط غير مدعوم.',
            type: 'error'
          });
        }
      })
      .catch((err) => console.error('An error occurred', err));
  };

  const handleShowStatement = (customer) => {
    setSelectedCustomer(customer);
    setStatementModalVisible(true);
  };

  const exportToPDF = async () => {
    if (!selectedCustomer) return;
    const customerDebts = debts.filter(d => d.name === selectedCustomer.name);
    const stats = getCustomerDebtStats(selectedCustomer.name);

    const htmlContent = `
      <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #6366F1; padding-bottom: 20px;">
          <div>
            <h1 style="color: #6366F1; margin: 0; font-size: 32px;">مـصـروف - MASSROF</h1>
            <p style="color: #666; margin: 5px 0 0 0;">كشف حساب زبون مالي</p>
          </div>
          <div style="text-align: left;">
            <p style="margin: 0;">التاريخ: ${new Date().toLocaleDateString('ar-EG')}</p>
          </div>
        </div>
        <div style="margin-top: 30px; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
          <h2 style="margin-top: 0; color: #1e293b;">بيانات الزبون:</h2>
          <p style="font-size: 18px; margin: 5px 0;"><strong>الاسم:</strong> ${selectedCustomer.name}</p>
          <p style="font-size: 18px; margin: 5px 0;"><strong>رقم الهاتف:</strong> ${selectedCustomer.phone || 'غير مسجل'}</p>
        </div>
        <div style="margin-top: 30px;">
          <h2 style="color: #1e293b; border-right: 4px solid #6366F1; padding-right: 10px;">ملخص المبالغ المتبقية:</h2>
          <div style="display: flex; gap: 20px; margin-top: 15px;">
            <div style="flex: 1; background: #fff1f2; padding: 15px; border-radius: 10px; text-align: center; border: 1px solid #fecdd3;">
              <p style="margin: 0; color: #9f1239; font-size: 14px;">بالدولار</p>
              <h3 style="margin: 5px 0; color: #e11d48;">$ ${stats.usd.toLocaleString()}</h3>
            </div>
            <div style="flex: 1; background: #fff1f2; padding: 15px; border-radius: 10px; text-align: center; border: 1px solid #fecdd3;">
              <p style="margin: 0; color: #9f1239; font-size: 14px;">بالليرة التركية</p>
              <h3 style="margin: 5px 0; color: #e11d48;">TL ${stats.try_.toLocaleString()}</h3>
            </div>
            <div style="flex: 1; background: #fff1f2; padding: 15px; border-radius: 10px; text-align: center; border: 1px solid #fecdd3;">
              <p style="margin: 0; color: #9f1239; font-size: 14px;">بالليرة السورية</p>
              <h3 style="margin: 5px 0; color: #e11d48;">LS ${stats.syp.toLocaleString()}</h3>
            </div>
          </div>
        </div>
        <div style="margin-top: 40px;">
          <h2 style="color: #1e293b;">سجل العمليات التفصيلي:</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #6366F1; color: white;">
                <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">التاريخ</th>
                <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">البيان (ملاحظات)</th>
                <th style="padding: 12px; text-align: center; border: 1px solid #ddd;">المبلغ</th>
                <th style="padding: 12px; text-align: center; border: 1px solid #ddd;">الحالة</th>
              </tr>
            </thead>
            <tbody>
              ${customerDebts.map(debt => `
                <tr style="background-color: ${debt.status === 'paid' ? '#f0fdf4' : '#fff'};">
                  <td style="padding: 10px; border: 1px solid #ddd;">${new Date(debt.date).toLocaleDateString('ar-EG')}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${debt.note || 'دين مسجل'}</td>
                  <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-weight: bold;">
                    ${debt.currency === 'USD' ? '$' : debt.currency === 'TRY' ? 'TL' : 'LS'} ${parseFloat(debt.amount).toLocaleString()}
                  </td>
                  <td style="padding: 10px; border: 1px solid #ddd; text-align: center; color: ${debt.status === 'paid' ? '#16a34a' : '#dc2626'}; font-weight: bold;">
                    ${debt.status === 'paid' ? 'مسدد' : 'غير مسدد'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `كشف حساب - ${selectedCustomer.name}`,
        UTI: 'com.adobe.pdf',
      });
    } catch (error) {
      Alert.alert('خطأ', 'فشل تصدير ملف PDF');
    }
  };

  const handleAddOrUpdate = () => {
    if (!newCustomerName.trim()) return;

    if (isEditing) {
      updateCustomer(editingId, newCustomerName.trim(), newCustomerPhone.trim());
      triggerToast('تم التحديث!', 'تم تعديل بيانات الزبون بنجاح.', 'success');
    } else {
      const success = addCustomer(newCustomerName.trim(), newCustomerPhone.trim());
      if (!success) {
        setAlertConfig({
          visible: true,
          title: 'اسم مكرر',
          message: 'هذا الاسم موجود مسبقاً في قائمة الزبائن، يرجى اختيار اسم مختلف أو إضافة تمييز.',
          type: 'warning'
        });
        return;
      }
      triggerToast('تمت الإضافة بنجاح!', 'تم حفظ الزبون الجديد.', 'success');
    }
    
    closeModal();
  };

  const openEditModal = (customer) => {
    setEditingId(customer.id);
    setNewCustomerName(customer.name);
    setNewCustomerPhone(customer.phone || '');
    setIsEditing(true);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setIsEditing(false);
    setEditingId(null);
    setNewCustomerName('');
    setNewCustomerPhone('');
  };

  const handleDelete = (id, name) => {
    Alert.alert('حذف زبون', `هل أنت متأكد من حذف الزبون "${name}"؟ هذا لن يحذف ديونه المسجلة مسبقاً.`, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: () => deleteCustomer(id) }
    ]);
  };

  const renderCustomer = ({ item }) => {
    const stats = getCustomerDebtStats(item.name);
    return (
      <View style={[styles.customerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={styles.miniBtn}><Trash2 size={16} color={theme.danger} /></TouchableOpacity>
            <TouchableOpacity onPress={() => openEditModal(item)} style={styles.miniBtn}><Edit3 size={16} color={theme.primary} /></TouchableOpacity>
          </View>
          <View style={styles.customerInfo}>
            <Text style={[styles.customerName, { color: theme.text }]}>{item.name}</Text>
            <View style={styles.phoneRow}><Text style={[styles.phoneText, { color: theme.textSecondary }]}>{item.phone || 'لا يوجد رقم هاتف'}</Text><Phone size={12} color={theme.textSecondary} style={{ marginLeft: 4 }} /></View>
          </View>
          <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}><UserCheck size={26} color={theme.primary} /></View>
        </View>
        <View style={[styles.debtBadgeContainer, { borderTopColor: theme.border }]}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}><Text style={[styles.statLabel, { color: theme.textSecondary }]}>USD</Text><Text style={[styles.statValue, { color: stats.usd > 0 ? theme.danger : theme.success }]}>${stats.usd.toFixed(1)}</Text></View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}><Text style={[styles.statLabel, { color: theme.textSecondary }]}>TRY</Text><Text style={[styles.statValue, { color: stats.try_ > 0 ? theme.danger : theme.success }]}>TL {stats.try_.toFixed(0)}</Text></View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}><Text style={[styles.statLabel, { color: theme.textSecondary }]}>SYP</Text><Text style={[styles.statValue, { color: (stats.syp || 0) > 0 ? theme.danger : theme.success }]}>LS {(stats.syp || 0).toLocaleString()}</Text></View>
          </View>
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#25D36620' }]} onPress={() => sendWhatsAppMessage(item)}><MessageCircle size={16} color="#25D366" /><Text style={[styles.actionBtnText, { color: '#25D366' }]}>مراسلة</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => handleShowStatement(item)} style={[styles.actionBtn, { backgroundColor: theme.successLight }]}><FileText size={16} color={theme.success} /><Text style={[styles.actionBtnText, { color: theme.success }]}>كشف حساب</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {toast.visible && (
        <Animated.View style={[styles.successToast, { backgroundColor: toast.type === 'success' ? theme.success : '#F59E0B', opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {toast.type === 'success' ? <CheckCircle2 size={24} color="#fff" /> : <Users size={20} color="#fff" />}
          <View style={styles.toastTextContainer}><Text style={styles.toastTitle}>{toast.message}</Text><Text style={styles.toastSub}>{toast.sub}</Text></View>
        </Animated.View>
      )}
      <View style={styles.header}>
        <TouchableOpacity style={[styles.addFab, { backgroundColor: theme.primary }]} onPress={() => setModalVisible(true)}><Plus size={24} color="#fff" /><Text style={styles.addFabText}>إضافة زبون جديد</Text></TouchableOpacity>
        <View style={[styles.searchWrapper, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}><TextInput style={[styles.searchInput, { color: theme.text }]} placeholder="ابحث عن اسم الزبون..." placeholderTextColor={theme.textSecondary} value={searchQuery} onChangeText={setSearchQuery} /><Search size={20} color={theme.primary} /></View>
      </View>
      <FlatList
        data={filteredCustomers} keyExtractor={item => item.id} renderItem={renderCustomer} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (<View style={styles.listHeader}><Text style={[styles.listHeaderTitle, { color: theme.text }]}>قائمة الزبائن ({filteredCustomers.length})</Text></View>)}
        ListEmptyComponent={<View style={styles.emptyContainer}><Users size={64} color={theme.textSecondary} style={{ opacity: 0.3 }} /><Text style={[styles.emptyText, { color: theme.textSecondary }]}>لا توجد نتائج</Text></View>}
      />
      
      {/* ── Add/Edit Modal ── */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={closeModal}>
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={[styles.modalContent, { backgroundColor: theme.card }]}>
                <View style={styles.modalHeader}><TouchableOpacity onPress={closeModal}><X size={24} color={theme.text} /></TouchableOpacity><Text style={[styles.modalTitle, { color: theme.text }]}>{isEditing ? 'تعديل بيانات الزبون' : 'إضافة زبون جديد'}</Text></View>
                <View style={styles.modalBody}>
                  <View style={styles.inputGroup}><Text style={[styles.inputLabel, { color: theme.textSecondary }]}>اسم الزبون</Text><TextInput style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]} placeholder="الاسم الكامل..." placeholderTextColor={theme.textSecondary} value={newCustomerName} onChangeText={setNewCustomerName} /></View>
                  <View style={styles.inputGroup}><Text style={[styles.inputLabel, { color: theme.textSecondary }]}>رقم الهاتف (905xxxxxxx)</Text><TextInput style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]} placeholder="90xxxxxxxxxx" placeholderTextColor={theme.textSecondary} keyboardType="phone-pad" value={newCustomerPhone} onChangeText={setNewCustomerPhone} /></View>
                  <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.primary }]} onPress={handleAddOrUpdate}><Check size={22} color="#fff" style={{ marginLeft: 8 }} /><Text style={styles.confirmBtnText}>{isEditing ? 'حفظ التعديلات' : 'حفظ الزبون'}</Text></TouchableOpacity>
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── Statement Modal ── */}
      <Modal visible={statementModalVisible} transparent animationType="slide" onRequestClose={() => setStatementModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.statementContent, { backgroundColor: theme.background }]}>
            <View style={[styles.statementHeader, { borderBottomColor: theme.border }]}>
              <TouchableOpacity onPress={() => setStatementModalVisible(false)} style={styles.closeBtn}><X size={24} color={theme.text} /></TouchableOpacity>
              <View style={{ alignItems: 'flex-end' }}><Text style={[styles.modalTitle, { color: theme.text }]}>كشف حساب زبون</Text><Text style={{ color: theme.textSecondary, fontSize: 14 }}>{selectedCustomer?.name}</Text></View>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20 }}>
              <View style={styles.summaryRow}>
                <SummaryCard label="دولار" amount={getCustomerDebtStats(selectedCustomer?.name).usd} symbol="$" color={theme.danger} theme={theme} />
                <SummaryCard label="تركي" amount={getCustomerDebtStats(selectedCustomer?.name).try_} symbol="TL" color={theme.danger} theme={theme} />
                <SummaryCard label="سوري" amount={getCustomerDebtStats(selectedCustomer?.name).syp} symbol="LS" color={theme.danger} theme={theme} />
              </View>
              <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24 }]}>سجل الديون</Text>
              {debts.filter(d => d.name === selectedCustomer?.name).map((debt) => (
                <View key={debt.id} style={[styles.statementRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={styles.debtInfo}><Text style={[styles.debtNote, { color: theme.text }]}>{debt.note || 'دين'}</Text><Text style={{ color: theme.textSecondary, fontSize: 11 }}>{new Date(debt.date).toLocaleDateString('ar-EG')}</Text></View>
                  <View style={{ alignItems: 'flex-end' }}><Text style={[styles.debtAmount, { color: debt.status === 'pending' ? theme.danger : theme.success }]}>{debt.currency === 'SYP' ? 'LS' : debt.currency === 'TRY' ? 'TL' : '$'} {parseFloat(debt.amount).toLocaleString()}</Text></View>
                </View>
              ))}
            </ScrollView>
            <View style={[styles.modalFooter, { borderTopColor: theme.border, flexDirection: 'row-reverse', gap: 10 }]}>
              <TouchableOpacity style={[styles.printBtn, { backgroundColor: theme.primary, flex: 1 }]} onPress={exportToPDF}><Share2 size={20} color="#fff" /><Text style={styles.printBtnText}>تصدير</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.printBtn, { backgroundColor: '#25D366', flex: 1 }]} onPress={() => sendWhatsAppMessage(selectedCustomer)}><MessageCircle size={20} color="#fff" /><Text style={styles.printBtnText}>واتساب</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Custom Premium Alert Modal ── */}
      <Modal visible={alertConfig.visible} transparent animationType="fade">
        <View style={styles.alertOverlay}>
          <View style={[styles.alertCard, { backgroundColor: theme.card }]}>
            <View style={[styles.alertIconInner, { backgroundColor: alertConfig.type === 'error' ? '#FEF2F2' : '#FFF7ED' }]}>
              <AlertCircle size={40} color={alertConfig.type === 'error' ? theme.danger : '#F59E0B'} />
            </View>
            <Text style={[styles.alertTitle, { color: theme.text }]}>{alertConfig.title}</Text>
            <Text style={[styles.alertMessage, { color: theme.textSecondary }]}>{alertConfig.message}</Text>
            <TouchableOpacity style={[styles.alertBtn, { backgroundColor: theme.primary }]} onPress={() => setAlertConfig({ ...alertConfig, visible: false })}><Text style={styles.alertBtnText}>حسناً، فهمت</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const SummaryCard = ({ label, amount, symbol, color, theme }) => (
  <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
    <Text style={{ color: theme.textSecondary, fontSize: 11 }}>{label}</Text>
    <Text style={{ color: color, fontSize: 16, fontWeight: 'bold', marginTop: 4 }}>{symbol} {amount.toLocaleString()}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  successToast: { position: 'absolute', top: 0, left: 20, right: 20, zIndex: 9999, flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 20, elevation: 10 },
  toastTextContainer: { marginRight: 12, flex: 1, alignItems: 'flex-end' },
  toastTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  toastSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 2 },
  header: { paddingTop: 10 },
  addFab: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: SIZES.padding, height: 50, borderRadius: 14 },
  addFabText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', margin: SIZES.padding, paddingHorizontal: 18, height: 54, borderRadius: 18, borderWidth: 1 },
  searchInput: { flex: 1, textAlign: 'right', fontSize: 16, marginRight: 12 },
  listContent: { paddingHorizontal: SIZES.padding, paddingBottom: 40 },
  listHeader: { marginBottom: 15, alignItems: 'flex-end' },
  listHeaderTitle: { fontSize: 18, fontWeight: 'bold' },
  customerCard: { borderRadius: 24, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, justifyContent: 'space-between' },
  customerInfo: { flex: 1, alignItems: 'flex-end', marginRight: 16 },
  customerName: { fontSize: 17, fontWeight: 'bold' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  phoneText: { fontSize: 12 },
  avatar: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  miniBtn: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.03)' },
  debtBadgeContainer: { padding: 16, borderTopWidth: 1 },
  statsRow: { flexDirection: 'row-reverse', justifyContent: 'space-around', marginBottom: 16 },
  statItem: { alignItems: 'center' },
  statLabel: { fontSize: 10, marginBottom: 4 },
  statValue: { fontSize: 15, fontWeight: 'bold' },
  statDivider: { width: 1, height: 30 },
  actionRow: { flexDirection: 'row-reverse', gap: 10 },
  actionBtn: { flex: 1, height: 40, borderRadius: 12, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 6 },
  actionBtnText: { fontSize: 12, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  modalBody: { gap: 20 },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 13, fontWeight: '600', textAlign: 'right' },
  modalInput: { height: 54, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, textAlign: 'right', fontSize: 16 },
  confirmBtn: { height: 56, borderRadius: 18, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  statementContent: { height: '85%', borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  statementHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  closeBtn: { padding: 4 },
  summaryRow: { flexDirection: 'row-reverse', gap: 10 },
  summaryCard: { flex: 1, padding: 12, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'right', marginBottom: 16 },
  statementRow: { flexDirection: 'row-reverse', alignItems: 'center', padding: 14, borderRadius: 18, borderWidth: 1, marginBottom: 10 },
  debtInfo: { flex: 1, alignItems: 'flex-end' },
  debtNote: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  debtAmount: { fontSize: 15, fontWeight: 'bold' },
  modalFooter: { padding: 20, borderTopWidth: 1 },
  printBtn: { height: 54, borderRadius: 16, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 10 },
  printBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  emptyText: { fontSize: 14, textAlign: 'center' },
  alertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  alertCard: { width: '100%', borderRadius: 28, padding: 25, alignItems: 'center', elevation: 20 },
  alertIconInner: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  alertTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  alertMessage: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 25, paddingHorizontal: 10 },
  alertBtn: { width: '100%', height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  alertBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default CustomersScreen;
