import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HealthRecord {
  id: string;
  type: 'vaccine' | 'medication' | 'vitamin' | 'appointment';
  title: string;
  scheduledDate: Date;
  completedDate?: Date;
  dosage?: string;
  notes?: string;
  isCompleted: boolean;
  isOverdue?: boolean;
}

const mockHealthRecords: HealthRecord[] = [
  {
    id: '1',
    type: 'vaccine',
    title: '2-Month Vaccines',
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    isCompleted: false,
    notes: 'DTaP, Hib, IPV, PCV, RV',
  },
  {
    id: '2',
    type: 'medication',
    title: 'Vitamin D Drops',
    scheduledDate: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
    isCompleted: false,
    dosage: '400 IU daily',
  },
  {
    id: '3',
    type: 'appointment',
    title: 'Pediatrician Check-up',
    scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    isCompleted: false,
    notes: 'Regular 2-month check-up',
  },
  {
    id: '4',
    type: 'vitamin',
    title: 'Probiotics',
    scheduledDate: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    completedDate: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    isCompleted: true,
    dosage: '5 drops',
  },
];

function HealthCard({ record }: { record: HealthRecord }) {
  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'vaccine':
        return { icon: 'medical', label: 'Vaccine', color: '#FF3B30' };
      case 'medication':
        return { icon: 'medical-outline', label: 'Medication', color: '#007AFF' };
      case 'vitamin':
        return { icon: 'nutrition', label: 'Vitamin', color: '#FF9500' };
      case 'appointment':
        return { icon: 'calendar', label: 'Appointment', color: '#34C759' };
      default:
        return { icon: 'help', label: 'Unknown', color: '#8E8E93' };
    }
  };

  const typeInfo = getTypeInfo(record.type);
  const now = new Date();
  const isOverdue = record.scheduledDate < now && !record.isCompleted;
  const timeUntil = Math.ceil((record.scheduledDate.getTime() - now.getTime()) / (1000 * 60 * 60));
  
  let timeText = '';
  if (record.isCompleted) {
    timeText = 'Completed';
  } else if (isOverdue) {
    timeText = 'Overdue';
  } else if (timeUntil < 24) {
    timeText = `in ${timeUntil}h`;
  } else {
    const days = Math.ceil(timeUntil / 24);
    timeText = `in ${days}d`;
  }

  return (
    <View style={[
      styles.healthCard, 
      record.isCompleted && styles.completedCard,
      isOverdue && styles.overdueCard
    ]}>
      <View style={[styles.iconContainer, { backgroundColor: typeInfo.color + '20' }]}>
        <Ionicons name={typeInfo.icon as any} size={24} color={typeInfo.color} />
      </View>
      <View style={styles.healthInfo}>
        <Text style={styles.healthTitle}>{record.title}</Text>
        <Text style={styles.healthType}>{typeInfo.label}</Text>
        {record.dosage && <Text style={styles.healthDosage}>{record.dosage}</Text>}
        {record.notes && <Text style={styles.healthNotes}>{record.notes}</Text>}
        <Text style={styles.healthSchedule}>
          {record.scheduledDate.toLocaleDateString()} at{' '}
          {record.scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      <View style={styles.statusContainer}>
        <Text style={[
          styles.statusText,
          record.isCompleted && styles.completedText,
          isOverdue && styles.overdueText
        ]}>
          {timeText}
        </Text>
        {!record.isCompleted && (
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: typeInfo.color }]}
          >
            <Ionicons name="checkmark" size={16} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function UpcomingCard({ title, count, type, color }: {
  title: string;
  count: number;
  type: string;
  color: string;
}) {
  return (
    <View style={styles.upcomingCard}>
      <View style={[styles.upcomingIcon, { backgroundColor: color + '20' }]}>
        <Text style={[styles.upcomingCount, { color }]}>{count}</Text>
      </View>
      <View style={styles.upcomingInfo}>
        <Text style={styles.upcomingTitle}>{title}</Text>
        <Text style={styles.upcomingType}>{type}</Text>
      </View>
    </View>
  );
}

export default function HealthScreen() {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming');

  const upcomingRecords = mockHealthRecords.filter(r => !r.isCompleted);
  const completedRecords = mockHealthRecords.filter(r => r.isCompleted);
  const overdueRecords = upcomingRecords.filter(r => r.scheduledDate < new Date());

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Health & Care</Text>
          <Text style={styles.headerSubtitle}>Vaccines, Medications & Appointments</Text>
        </View>

        {/* Overview Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.overviewGrid}>
            <UpcomingCard
              title="Due Today"
              count={2}
              type="medications"
              color="#007AFF"
            />
            <UpcomingCard
              title="This Week"
              count={3}
              type="scheduled"
              color="#34C759"
            />
            <UpcomingCard
              title="Overdue"
              count={overdueRecords.length}
              type="items"
              color="#FF3B30"
            />
            <UpcomingCard
              title="Completed"
              count={completedRecords.length}
              type="this month"
              color="#5856D6"
            />
          </View>
        </View>

        {/* Tab Selector */}
        <View style={styles.section}>
          <View style={styles.tabSelector}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'upcoming' && styles.tabButtonActive]}
              onPress={() => setActiveTab('upcoming')}
            >
              <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
                Upcoming ({upcomingRecords.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'completed' && styles.tabButtonActive]}
              onPress={() => setActiveTab('completed')}
            >
              <Text style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
                Completed ({completedRecords.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Health Records */}
        <View style={styles.section}>
          {activeTab === 'upcoming' && (
            <>
              {overdueRecords.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: '#FF3B30' }]}>Overdue</Text>
                  {overdueRecords.map((record) => (
                    <HealthCard key={record.id} record={record} />
                  ))}
                </>
              )}
              <Text style={styles.sectionTitle}>Upcoming</Text>
              {upcomingRecords.filter(r => r.scheduledDate >= new Date()).map((record) => (
                <HealthCard key={record.id} record={record} />
              ))}
            </>
          )}

          {activeTab === 'completed' && (
            <>
              <Text style={styles.sectionTitle}>Completed</Text>
              {completedRecords.map((record) => (
                <HealthCard key={record.id} record={record} />
              ))}
            </>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Add</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#FF3B30' }]}>
              <Ionicons name="medical" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Vaccine</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#007AFF' }]}>
              <Ionicons name="medical-outline" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Medicine</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: '#34C759' }]}>
              <Ionicons name="calendar" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Appointment</Text>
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
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  upcomingCard: {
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
  upcomingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  upcomingCount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  upcomingType: {
    fontSize: 12,
    color: '#8E8E93',
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: '#E5E5E7',
    borderRadius: 8,
    padding: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#5B9BD5',
  },
  healthCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  completedCard: {
    opacity: 0.7,
  },
  overdueCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    marginTop: 4,
  },
  healthInfo: {
    flex: 1,
  },
  healthTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  healthType: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  healthDosage: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
    fontWeight: '500',
  },
  healthNotes: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  healthSchedule: {
    fontSize: 12,
    color: '#8E8E93',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusText: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 8,
    fontWeight: '500',
  },
  completedText: {
    color: '#34C759',
  },
  overdueText: {
    color: '#FF3B30',
  },
  actionButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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