import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SleepRecord {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in minutes
  quality?: 'poor' | 'fair' | 'good' | 'excellent';
  notes?: string;
}

const mockSleeps: SleepRecord[] = [
  {
    id: '1',
    startTime: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    endTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    duration: 120,
    quality: 'good',
  },
  {
    id: '2',
    startTime: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    endTime: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    duration: 90,
    quality: 'fair',
  },
  {
    id: '3',
    startTime: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago (current sleep)
    endTime: undefined, // Still sleeping
    duration: undefined,
  },
];

function SleepCard({ sleep }: { sleep: SleepRecord }) {
  const getQualityColor = (quality?: string) => {
    switch (quality) {
      case 'excellent': return '#34C759';
      case 'good': return '#30D158';
      case 'fair': return '#FF9500';
      case 'poor': return '#FF3B30';
      default: return '#8E8E93';
    }
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'In progress...';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const isActive = !sleep.endTime;
  const timeAgo = Math.floor((Date.now() - sleep.startTime.getTime()) / (1000 * 60 * 60));
  
  return (
    <View style={[styles.sleepCard, isActive && styles.activeSleepCard]}>
      <View style={[styles.iconContainer, { 
        backgroundColor: isActive ? '#5856D6' + '20' : '#8E8E93' + '20' 
      }]}>
        <Ionicons 
          name={isActive ? 'moon' : 'moon-outline'} 
          size={24} 
          color={isActive ? '#5856D6' : '#8E8E93'} 
        />
      </View>
      <View style={styles.sleepInfo}>
        <Text style={styles.sleepStatus}>
          {isActive ? 'Currently Sleeping' : 'Nap Completed'}
        </Text>
        <Text style={styles.sleepDuration}>{formatDuration(sleep.duration)}</Text>
        <Text style={styles.sleepTime}>
          Started: {sleep.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {sleep.endTime && ` - ${sleep.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        </Text>
        {sleep.quality && (
          <View style={styles.qualityContainer}>
            <View style={[styles.qualityDot, { backgroundColor: getQualityColor(sleep.quality) }]} />
            <Text style={styles.qualityText}>{sleep.quality} sleep</Text>
          </View>
        )}
      </View>
      <TouchableOpacity style={styles.editButton}>
        <Ionicons name="ellipsis-horizontal" size={20} color="#8E8E93" />
      </TouchableOpacity>
    </View>
  );
}

function StatsCard({ title, value, subtitle, color = '#5856D6' }: {
  title: string;
  value: string;
  subtitle: string;
  color?: string;
}) {
  return (
    <View style={styles.statsCard}>
      <View style={[styles.statsIcon, { backgroundColor: color + '20' }]}>
        <View style={[styles.statsDot, { backgroundColor: color }]} />
      </View>
      <View style={styles.statsInfo}>
        <Text style={styles.statsTitle}>{title}</Text>
        <Text style={styles.statsValue}>{value}</Text>
        <Text style={styles.statsSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

export default function SleepScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week'>('today');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Sleep Tracker</Text>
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
              title="Total Sleep"
              value="12h 30m"
              subtitle="today"
              color="#5856D6"
            />
            <StatsCard
              title="Naps Today"
              value="4"
              subtitle="completed"
              color="#30D158"
            />
            <StatsCard
              title="Last Nap"
              value="2h ago"
              subtitle="2h duration"
              color="#FF9500"
            />
            <StatsCard
              title="Night Sleep"
              value="8h 45m"
              subtitle="last night"
              color="#007AFF"
            />
          </View>
        </View>

        {/* Current Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Status</Text>
          <View style={styles.currentStatusCard}>
            <View style={styles.statusInfo}>
              <Ionicons name="moon" size={32} color="#5856D6" />
              <Text style={styles.statusTitle}>Currently Sleeping</Text>
              <Text style={styles.statusDuration}>2h 15m</Text>
              <Text style={styles.statusSubtitle}>Started at 2:30 PM</Text>
            </View>
            <TouchableOpacity style={styles.stopButton}>
              <Ionicons name="stop" size={20} color="#fff" />
              <Text style={styles.stopButtonText}>End Sleep</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Sleep */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Sleep Sessions</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {mockSleeps.map((sleep) => (
            <SleepCard key={sleep.id} sleep={sleep} />
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#5856D6' }]}>
              <Ionicons name="moon" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Start Sleep</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#30D158' }]}>
              <Ionicons name="sunny" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Wake Up</Text>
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
    marginBottom: 16,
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
  statsIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statsDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statsInfo: {
    flex: 1,
  },
  statsTitle: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 2,
  },
  statsValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  statsSubtitle: {
    fontSize: 11,
    color: '#8E8E93',
  },
  currentStatusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  statusInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 8,
    marginBottom: 4,
  },
  statusDuration: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#5856D6',
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stopButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  sleepCard: {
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
  activeSleepCard: {
    borderWidth: 2,
    borderColor: '#5856D6',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  sleepInfo: {
    flex: 1,
  },
  sleepStatus: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  sleepDuration: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5856D6',
    marginBottom: 4,
  },
  sleepTime: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  qualityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qualityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  qualityText: {
    fontSize: 12,
    color: '#8E8E93',
    textTransform: 'capitalize',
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