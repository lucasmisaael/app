import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FeedingRecord {
  id: string;
  timestamp: Date;
  duration: number;
  type: 'breast_left' | 'breast_right' | 'bottle';
  amount?: number;
  notes?: string;
}

const mockFeedings: FeedingRecord[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    duration: 15,
    type: 'breast_left',
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    duration: 12,
    type: 'breast_right',
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    duration: 20,
    type: 'bottle',
    amount: 120,
  },
];

function FeedingCard({ feeding }: { feeding: FeedingRecord }) {
  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'breast_left':
        return { icon: 'nutrition', label: 'Left Breast', color: '#FF9500' };
      case 'breast_right':
        return { icon: 'nutrition', label: 'Right Breast', color: '#FF6B35' };
      case 'bottle':
        return { icon: 'wine', label: 'Bottle', color: '#007AFF' };
      default:
        return { icon: 'nutrition', label: 'Unknown', color: '#8E8E93' };
    }
  };

  const typeInfo = getTypeInfo(feeding.type);
  const timeAgo = Math.floor((Date.now() - feeding.timestamp.getTime()) / (1000 * 60 * 60));
  
  return (
    <View style={styles.feedingCard}>
      <View style={[styles.iconContainer, { backgroundColor: typeInfo.color + '20' }]}>
        <Ionicons name={typeInfo.icon as any} size={24} color={typeInfo.color} />
      </View>
      <View style={styles.feedingInfo}>
        <Text style={styles.feedingType}>{typeInfo.label}</Text>
        <Text style={styles.feedingDetails}>
          {feeding.duration} minutes
          {feeding.amount ? ` • ${feeding.amount}ml` : ''}
        </Text>
        <Text style={styles.feedingTime}>
          {feeding.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {` • ${timeAgo}h ago`}
        </Text>
      </View>
      <TouchableOpacity style={styles.editButton}>
        <Ionicons name="ellipsis-horizontal" size={20} color="#8E8E93" />
      </TouchableOpacity>
    </View>
  );
}

function StatsCard({ title, value, subtitle }: {
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <View style={styles.statsCard}>
      <Text style={styles.statsTitle}>{title}</Text>
      <Text style={styles.statsValue}>{value}</Text>
      <Text style={styles.statsSubtitle}>{subtitle}</Text>
    </View>
  );
}

export default function FeedingScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week'>('today');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Feeding Tracker</Text>
          <View style={styles.periodSelector}>
            <TouchableOpacity
              style={[styles.periodButton, selectedPeriod === 'today' && styles.periodButtonActive]}
              onPress={() => setSelectedPeriod('today')}
            >
              <Text style={[styles.periodText, selectedPeriod === 'today' && styles.periodTextActive]}>
                Today
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.periodButton, selectedPeriod === 'week' && styles.periodButtonActive]}
              onPress={() => setSelectedPeriod('week')}
            >
              <Text style={[styles.periodText, selectedPeriod === 'week' && styles.periodTextActive]}>
                This Week
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Summary */}
        <View style={styles.section}>
          <View style={styles.statsGrid}>
            <StatsCard
              title="Total Feedings"
              value="8"
              subtitle="today"
            />
            <StatsCard
              title="Last Feeding"
              value="2h ago"
              subtitle="left breast"
            />
            <StatsCard
              title="Average Duration"
              value="16 min"
              subtitle="this week"
            />
            <StatsCard
              title="Next Feeding"
              value="30 min"
              subtitle="estimated"
            />
          </View>
        </View>

        {/* Recent Feedings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Feedings</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {mockFeedings.map((feeding) => (
            <FeedingCard key={feeding.id} feeding={feeding} />
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#FF9500' }]}>
              <Ionicons name="chevron-back" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Left Breast</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#FF6B35' }]}>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Right Breast</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#007AFF' }]}>
              <Ionicons name="wine" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Bottle</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#E5E5E7',
    borderRadius: 8,
    padding: 2,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  periodText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  periodTextActive: {
    color: '#5B9BD5',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  viewAllText: {
    fontSize: 14,
    color: '#5B9BD5',
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  statsValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  statsSubtitle: {
    fontSize: 11,
    color: '#8E8E93',
  },
  feedingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  feedingInfo: {
    flex: 1,
  },
  feedingType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  feedingDetails: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 2,
  },
  feedingTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
  editButton: {
    padding: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});