import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DiaperRecord {
  id: string;
  timestamp: Date;
  type: 'wet' | 'dirty' | 'both';
  notes?: string;
}

const mockDiapers: DiaperRecord[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    type: 'wet',
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    type: 'both',
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 9 * 60 * 60 * 1000), // 9 hours ago
    type: 'dirty',
  },
];

function DiaperCard({ diaper }: { diaper: DiaperRecord }) {
  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'wet':
        return { icon: 'water', label: 'Wet Diaper', color: '#007AFF' };
      case 'dirty':
        return { icon: 'leaf', label: 'Dirty Diaper', color: '#8B4513' };
      case 'both':
        return { icon: 'duplicate', label: 'Wet & Dirty', color: '#FF9500' };
      default:
        return { icon: 'help', label: 'Unknown', color: '#8E8E93' };
    }
  };

  const typeInfo = getTypeInfo(diaper.type);
  const timeAgo = Math.floor((Date.now() - diaper.timestamp.getTime()) / (1000 * 60 * 60));
  
  return (
    <View style={styles.diaperCard}>
      <View style={[styles.iconContainer, { backgroundColor: typeInfo.color + '20' }]}>
        <Ionicons name={typeInfo.icon as any} size={24} color={typeInfo.color} />
      </View>
      <View style={styles.diaperInfo}>
        <Text style={styles.diaperType}>{typeInfo.label}</Text>
        <Text style={styles.diaperTime}>
          {diaper.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {` • ${timeAgo}h ago`}
        </Text>
        {diaper.notes && <Text style={styles.diaperNotes}>{diaper.notes}</Text>}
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

export default function DiaperScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week'>('today');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Diaper Tracker</Text>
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
              title="Total Changes"
              value="6"
              subtitle="today"
            />
            <StatsCard
              title="Last Change"
              value="3h ago"
              subtitle="wet diaper"
            />
            <StatsCard
              title="Wet Diapers"
              value="4"
              subtitle="today"
            />
            <StatsCard
              title="Dirty Diapers"
              value="2"
              subtitle="today"
            />
          </View>
        </View>

        {/* Recent Changes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Changes</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {mockDiapers.map((diaper) => (
            <DiaperCard key={diaper.id} diaper={diaper} />
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#007AFF' }]}>
              <Ionicons name="water" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Wet</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#8B4513' }]}>
              <Ionicons name="leaf" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Dirty</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#FF9500' }]}>
              <Ionicons name="duplicate" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Both</Text>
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
  diaperCard: {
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
  diaperInfo: {
    flex: 1,
  },
  diaperType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  diaperTime: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 2,
  },
  diaperNotes: {
    fontSize: 12,
    color: '#8E8E93',
    fontStyle: 'italic',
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