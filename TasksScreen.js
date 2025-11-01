import React, { useState, useEffect } from 'react';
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

const TasksScreen = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Mock tasks data
    setTasks([
      {
        id: 1,
        title: 'Visit Our Website',
        description: 'Visit our website and stay for 30 seconds',
        category: 'link_visit',
        reward: 50,
        type: 'link_visit',
        proof_required: false,
      },
      {
        id: 2,
        title: 'Complete Survey',
        description: 'Answer a few questions about our service',
        category: 'proof_task',
        reward: 100,
        type: 'proof_task',
        proof_required: true,
      },
      {
        id: 3,
        title: 'Watch Video Ad',
        description: 'Watch a short video advertisement',
        category: 'ads',
        reward: 25,
        type: 'ads',
        proof_required: false,
      },
    ]);
  }, []);

  const categories = [
    { id: 'all', name: 'All Tasks' },
    { id: 'link_visit', name: 'Link Visit' },
    { id: 'proof_task', name: 'Proof Tasks' },
    { id: 'ads', name: 'Ads' },
  ];

  const handleTaskPress = (task) => {
    if (task.type === 'link_visit') {
      Alert.alert(
        'Start Task',
        `Are you ready to start "${task.title}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Start', 
            onPress: () => startLinkVisitTask(task) 
          },
        ]
      );
    } else if (task.proof_required) {
      // Navigate to proof submission screen
      Alert.alert('Proof Required', 'This task requires proof submission.');
    } else {
      Alert.alert('Task Started', 'Task has been started!');
    }
  };

  const startLinkVisitTask = (task) => {
    // In real app, this would open a WebView
    Alert.alert(
      'Task Instructions',
      'Please visit the link and stay for 30 seconds to earn coins.',
      [
        {
          text: 'I Completed',
          onPress: () => completeTask(task),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const completeTask = (task) => {
    Alert.alert(
      'Success!',
      `You earned ${task.reward} coins for completing "${task.title}"`,
      [{ text: 'OK' }]
    );
  };

  const filteredTasks = tasks.filter(task => {
    const matchesCategory = selectedCategory === 'all' || task.category === selectedCategory;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Categories */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(category => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.id && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextActive,
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tasks List */}
      <ScrollView style={styles.tasksList}>
        {filteredTasks.map(task => (
          <TouchableOpacity
            key={task.id}
            style={styles.taskCard}
            onPress={() => handleTaskPress(task)}
          >
            <View style={styles.taskHeader}>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <View style={styles.rewardBadge}>
                <Text style={styles.rewardText}>+{task.reward}</Text>
              </View>
            </View>
            <Text style={styles.taskDescription}>{task.description}</Text>
            <View style={styles.taskFooter}>
              <View style={styles.taskType}>
                <Ionicons 
                  name={task.type === 'link_visit' ? 'link' : 'document-text'} 
                  size={16} 
                  color="#6B7280" 
                />
                <Text style={styles.taskTypeText}>
                  {task.type === 'link_visit' ? 'Link Visit' : 'Proof Task'}
                </Text>
              </View>
              <TouchableOpacity style={styles.startButton}>
                <Text style={styles.startButtonText}>Start</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E3A8A',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  categoriesContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  categoriesContent: {
    paddingRight: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#10B981',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  tasksList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  taskCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
  },
  rewardBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  rewardText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  taskDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskTypeText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  startButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default TasksScreen;