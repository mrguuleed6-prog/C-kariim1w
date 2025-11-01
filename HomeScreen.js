import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = () => {
  const [userData, setUserData] = useState({
    coins: 0,
    usdValue: 0,
    dailyCheckIn: false,
  });
  const [announcements, setAnnouncements] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    // Mock data - replace with actual API calls
    setUserData({
      coins: 1250,
      usdValue: 12.50,
      dailyCheckIn: false,
    });
    setAnnouncements([
      { id: 1, title: 'Welcome!', body: 'Welcome to TaskEarnSomali' },
      { id: 2, title: 'New Tasks', body: 'New tasks added daily' },
    ]);
    setRecentTasks([
      { id: 1, title: 'Visit Website', reward: 50 },
      { id: 2, title: 'Watch Video', reward: 25 },
    ]);
  }, []);

  const handleDailyCheckIn = () => {
    Alert.alert(
      'Success',
      'You received 10 coins for daily check-in!',
      [{ text: 'OK' }]
    );
    setUserData(prev => ({
      ...prev,
      coins: prev.coins + 10,
      usdValue: (prev.coins + 10) / 100,
      dailyCheckIn: true,
    }));
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header with Balance */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <View style={styles.logoPlaceholder}>
            <Ionicons name="star" size={24} color="#10B981" />
          </View>
          <Text style={styles.balanceTitle}>Your Balance</Text>
        </View>
        <Text style={styles.coinsText}>{userData.coins} Coins</Text>
        <Text style={styles.usdText}>${userData.usdValue.toFixed(2)} USD</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionButton} onPress={handleDailyCheckIn}>
          <View style={styles.actionIcon}>
            <Ionicons name="calendar" size={24} color="#10B981" />
          </View>
          <Text style={styles.actionText}>Daily Check-in</Text>
          {!userData.dailyCheckIn && <View style={styles.badge} />}
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <View style={styles.actionIcon}>
            <Ionicons name="share-social" size={24} color="#10B981" />
          </View>
          <Text style={styles.actionText}>Refer & Earn</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <View style={styles.actionIcon}>
            <Ionicons name="card" size={24} color="#10B981" />
          </View>
          <Text style={styles.actionText}>Withdraw</Text>
        </TouchableOpacity>
      </View>

      {/* Announcements */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Announcements</Text>
        {announcements.map(announcement => (
          <View key={announcement.id} style={styles.announcementCard}>
            <Text style={styles.announcementTitle}>{announcement.title}</Text>
            <Text style={styles.announcementBody}>{announcement.body}</Text>
          </View>
        ))}
      </View>

      {/* Recent Tasks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Tasks</Text>
        {recentTasks.map(task => (
          <View key={task.id} style={styles.taskCard}>
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <Text style={styles.taskReward}>+{task.reward} coins</Text>
            </View>
            <TouchableOpacity style={styles.taskButton}>
              <Text style={styles.taskButtonText}>Start</Text>
            </TouchableOpacity>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  balanceTitle: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  coinsText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  usdText: {
    fontSize: 18,
    color: '#10B981',
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#EF4444',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  announcementCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  announcementBody: {
    fontSize: 14,
    color: '#6B7280',
  },
  taskCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  taskReward: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '500',
  },
  taskButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  taskButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default HomeScreen;