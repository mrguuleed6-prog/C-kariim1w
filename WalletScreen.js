import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WalletScreen = () => {
  const [balance, setBalance] = useState({
    coins: 1250,
    usd: 12.50,
  });
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('EVCPlus');
  const [accountInfo, setAccountInfo] = useState('');
  const [withdrawHistory, setWithdrawHistory] = useState([
    { id: 1, method: 'EVCPlus', amount: 5.00, status: 'completed', date: '2024-01-15' },
    { id: 2, method: 'Zaad', amount: 3.00, status: 'pending', date: '2024-01-16' },
  ]);

  const withdrawMethods = [
    { id: 'EVCPlus', name: 'EVC Plus', icon: 'phone-portrait' },
    { id: 'Zaad', name: 'Zaad', icon: 'card' },
    { id: 'Payeer', name: 'Payeer', icon: 'globe' },
    { id: 'TRX', name: 'TRON (TRX)', icon: 'logo-bitcoin' },
  ];

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const minWithdraw = 1.00; // $1 for Somalia/Somaliland
    if (amount < minWithdraw) {
      Alert.alert('Error', `Minimum withdrawal is $${minWithdraw}`);
      return;
    }

    if (amount > balance.usd) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    if (!accountInfo.trim()) {
      Alert.alert('Error', 'Please enter your account information');
      return;
    }

    Alert.alert(
      'Confirm Withdrawal',
      `Withdraw $${amount.toFixed(2)} to ${selectedMethod}?\nAccount: ${accountInfo}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => processWithdrawal(amount),
        },
      ]
    );
  };

  const processWithdrawal = (amount) => {
    // In real app, this would call the API
    const newHistory = {
      id: Date.now(),
      method: selectedMethod,
      amount: amount,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
    };

    setWithdrawHistory([newHistory, ...withdrawHistory]);
    setBalance(prev => ({
      coins: prev.coins - (amount * 100),
      usd: prev.usd - amount,
    }));
    setWithdrawAmount('');
    setAccountInfo('');

    Alert.alert('Success', 'Withdrawal request submitted for admin approval');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'rejected': return '#EF4444';
      default: return '#6B7280';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceTitle}>Available Balance</Text>
        <Text style={styles.coinsBalance}>{balance.coins} Coins</Text>
        <Text style={styles.usdBalance}>${balance.usd.toFixed(2)} USD</Text>
        <Text style={styles.conversionRate}>100 coins = $1.00</Text>
      </View>

      {/* Withdrawal Section */}
      <View style={styles.withdrawSection}>
        <Text style={styles.sectionTitle}>Withdraw Funds</Text>

        {/* Withdrawal Method */}
        <Text style={styles.label}>Select Method</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.methodsContainer}
        >
          {withdrawMethods.map(method => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.methodButton,
                selectedMethod === method.id && styles.methodButtonActive,
              ]}
              onPress={() => setSelectedMethod(method.id)}
            >
              <Ionicons 
                name={method.icon} 
                size={24} 
                color={selectedMethod === method.id ? '#FFFFFF' : '#6B7280'} 
              />
              <Text style={[
                styles.methodText,
                selectedMethod === method.id && styles.methodTextActive,
              ]}>
                {method.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Amount Input */}
        <Text style={styles.label}>Amount (USD)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter amount in USD"
          placeholderTextColor="#6B7280"
          keyboardType="decimal-pad"
          value={withdrawAmount}
          onChangeText={setWithdrawAmount}
        />
        <Text style={styles.helperText}>
          Minimum: $1.00 (Somalia/Somaliland), $3.00 (Others)
        </Text>

        {/* Account Information */}
        <Text style={styles.label}>
          {selectedMethod === 'EVCPlus' || selectedMethod === 'Zaad' 
            ? 'Phone Number' 
            : selectedMethod === 'TRX' 
            ? 'TRON Wallet Address'
            : 'Account Information'}
        </Text>
        <TextInput
          style={styles.input}
          placeholder={
            selectedMethod === 'EVCPlus' || selectedMethod === 'Zaad' 
              ? 'Enter phone number' 
              : selectedMethod === 'TRX' 
              ? 'Enter TRON wallet address'
              : 'Enter account information'
          }
          placeholderTextColor="#6B7280"
          value={accountInfo}
          onChangeText={setAccountInfo}
        />

        {/* Withdraw Button */}
        <TouchableOpacity 
          style={styles.withdrawButton}
          onPress={handleWithdraw}
        >
          <Text style={styles.withdrawButtonText}>Request Withdrawal</Text>
        </TouchableOpacity>
      </View>

      {/* Withdrawal History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>Withdrawal History</Text>
        {withdrawHistory.map(item => (
          <View key={item.id} style={styles.historyItem}>
            <View style={styles.historyInfo}>
              <Text style={styles.historyMethod}>{item.method}</Text>
              <Text style={styles.historyDate}>{item.date}</Text>
            </View>
            <View style={styles.historyAmount}>
              <Text style={styles.historyAmountText}>${item.amount.toFixed(2)}</Text>
              <Text 
                style={[
                  styles.historyStatus,
                  { color: getStatusColor(item.status) }
                ]}
              >
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E3A8A',
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceTitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  coinsBalance: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  usdBalance: {
    fontSize: 24,
    color: '#10B981',
    fontWeight: '600',
    marginBottom: 8,
  },
  conversionRate: {
    fontSize: 14,
    color: '#6B7280',
  },
  withdrawSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  methodsContainer: {
    marginBottom: 8,
  },
  methodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 8,
    minWidth: 120,
  },
  methodButtonActive: {
    backgroundColor: '#10B981',
  },
  methodText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  methodTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  withdrawButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  withdrawButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  historySection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  historyInfo: {
    flex: 1,
  },
  historyMethod: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  historyAmount: {
    alignItems: 'flex-end',
  },
  historyAmountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  historyStatus: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default WalletScreen;