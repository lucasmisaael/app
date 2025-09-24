import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface RecentActivity {
  id: string;
  type: 'feeding' | 'diaper' | 'sleep' | 'health' | 'meal';
  title: string;
  time: string;
  details: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const mockActivities: RecentActivity[] = [
  {
    id: '1',
    type: 'feeding',
    title: 'Breast Feeding',
    time: '2 hours ago',
    details: 'Left breast • 15 minutes',
    icon: 'nutrition'
  },
  {
    id: '2',
    type: 'diaper',
    title: 'Diaper Change',
    time: '3 hours ago',
    details: 'Wet diaper',
    icon: 'happy'
  },
  {
    id: '3',
    type: 'sleep',
    title: 'Nap Time',
    time: '4 hours ago',
    details: '1h 30m sleep',
    icon: 'moon'
  },
];

function ActivityCard({ activity }: { activity: RecentActivity }) {
  const getIconColor = (type: string) => {
    switch (type) {
      case 'feeding': return '#FF9500';
      case 'diaper': return '#34C759';
      case 'sleep': return '#5856D6';
      case 'health': return '#FF3B30';
      default: return '#007AFF';
    }
  };

  return (
    <View style={styles.activityCard}>
      <View style={[styles.iconContainer, { backgroundColor: getIconColor(activity.type) + '20' }]}>
        <Ionicons name={activity.icon} size={24} color={getIconColor(activity.type)} />
      </View>
      <View style={styles.activityInfo}>
        <Text style={styles.activityTitle}>{activity.title}</Text>
        <Text style={styles.activityDetails}>{activity.details}</Text>
      </View>
      <Text style={styles.activityTime}>{activity.time}</Text>
    </View>
  );
}

function SummaryCard({ title, value, subtitle, color }: {
  title: string;
  value: string;
  subtitle: string;
  color: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={[styles.summaryIcon, { backgroundColor: color + '20' }]}>
        <View style={[styles.summaryDot, { backgroundColor: color }]} />
      </View>
      <View style={styles.summaryInfo}>
        <Text style={styles.summaryTitle}>{title}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
        <Text style={styles.summarySubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

export default function Dashboard() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Baby Dashboard</Text>
          <Text style={styles.headerSubtitle}>Today's Overview</Text>
        </View>

        {/* Today's Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Summary</Text>
          <View style={styles.summaryGrid}>
            <SummaryCard
              title="Feedings"
              value="6"
              subtitle="Last: 2h ago"
              color="#FF9500"
            />
            <SummaryCard
              title="Diapers"
              value="4"
              subtitle="Last: 3h ago"
              color="#34C759"
            />
            <SummaryCard
              title="Sleep"
              value="8h 30m"
              subtitle="4 naps"
              color="#5856D6"
            />
            <SummaryCard
              title="Next Meal"
              value="12:30 PM"
              subtitle="Lunch"
              color="#007AFF"
            />
          </View>
        </View>

        {/* Recent Activities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          {mockActivities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryCard: {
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
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  summaryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  summarySubtitle: {
    fontSize: 11,
    color: '#8E8E93',
  },
  activityCard: {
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
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  activityDetails: {
    fontSize: 14,
    color: '#8E8E93',
  },
  activityTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
});