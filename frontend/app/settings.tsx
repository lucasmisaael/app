import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SettingsItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  type: 'toggle' | 'navigation' | 'action';
  value?: boolean;
  onPress?: () => void;
}

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [feedingReminders, setFeedingReminders] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [backupEnabled, setBackupEnabled] = useState(false);

  const settingsData: SettingsItem[] = [
    // Baby Profile Section
    {
      id: 'baby_profile',
      title: 'Baby Profile',
      subtitle: 'Manage baby information',
      icon: 'person',
      type: 'navigation',
      onPress: () => console.log('Baby profile'),
    },
    
    // Notifications Section
    {
      id: 'notifications',
      title: 'Push Notifications',
      subtitle: 'Enable/disable all notifications',
      icon: 'notifications',
      type: 'toggle',
      value: notifications,
      onPress: () => setNotifications(!notifications),
    },
    {
      id: 'feeding_reminders',
      title: 'Feeding Reminders',
      subtitle: 'Automatic feeding notifications',
      icon: 'time',
      type: 'toggle',
      value: feedingReminders,
      onPress: () => setFeedingReminders(!feedingReminders),
    },
    
    // App Preferences
    {
      id: 'units',
      title: 'Units & Measurements',
      subtitle: 'ml/oz, kg/lbs, celsius/fahrenheit',
      icon: 'speedometer',
      type: 'navigation',
      onPress: () => console.log('Units'),
    },
    {
      id: 'theme',
      title: 'Dark Mode',
      subtitle: 'Switch between light and dark theme',
      icon: 'moon',
      type: 'toggle',
      value: darkMode,
      onPress: () => setDarkMode(!darkMode),
    },
    
    // Data & Backup
    {
      id: 'backup',
      title: 'Auto Backup',
      subtitle: 'Sync data to cloud storage',
      icon: 'cloud-upload',
      type: 'toggle',
      value: backupEnabled,
      onPress: () => setBackupEnabled(!backupEnabled),
    },
    {
      id: 'export',
      title: 'Export Data',
      subtitle: 'Download data for pediatrician',
      icon: 'download',
      type: 'navigation',
      onPress: () => {
        Alert.alert('Export Data', 'Feature coming soon! You\'ll be able to export your baby\'s data as PDF or CSV.');
      },
    },
    
    // Account & Security
    {
      id: 'account',
      title: 'Account Settings',
      subtitle: 'Sign in, privacy, security',
      icon: 'person-circle',
      type: 'navigation',
      onPress: () => console.log('Account'),
    },
    
    // Support & Info
    {
      id: 'help',
      title: 'Help & Support',
      subtitle: 'FAQs, contact support',
      icon: 'help-circle',
      type: 'navigation',
      onPress: () => console.log('Help'),
    },
    {
      id: 'about',
      title: 'About BabyTrack',
      subtitle: 'Version 1.0.0',
      icon: 'information-circle',
      type: 'navigation',
      onPress: () => {
        Alert.alert(
          'About BabyTrack',
          'BabyTrack v1.0.0\n\nA comprehensive baby care tracking app designed to help parents monitor their baby\'s feeding, sleeping, and health activities.\n\n© 2025 BabyTrack'
        );
      },
    },
  ];

  function SettingsItemComponent({ item }: { item: SettingsItem }) {
    return (
      <TouchableOpacity
        style={styles.settingsItem}
        onPress={item.onPress}
        activeOpacity={0.7}
      >
        <View style={styles.itemLeft}>
          <View style={styles.iconContainer}>
            <Ionicons name={item.icon} size={20} color="#5B9BD5" />
          </View>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            {item.subtitle && <Text style={styles.itemSubtitle}>{item.subtitle}</Text>}
          </View>
        </View>
        
        <View style={styles.itemRight}>
          {item.type === 'toggle' && (
            <Switch
              value={item.value}
              onValueChange={item.onPress}
              trackColor={{ false: '#E5E5E7', true: '#5B9BD5' }}
              thumbColor={item.value ? '#FFFFFF' : '#F4F3F4'}
            />
          )}
          {item.type === 'navigation' && (
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          )}
        </View>
      </TouchableOpacity>
    );
  }

  const notificationSettings = settingsData.filter(item => 
    ['notifications', 'feeding_reminders'].includes(item.id)
  );
  
  const appSettings = settingsData.filter(item => 
    ['units', 'theme'].includes(item.id)
  );
  
  const dataSettings = settingsData.filter(item => 
    ['backup', 'export'].includes(item.id)
  );
  
  const otherSettings = settingsData.filter(item => 
    ['baby_profile', 'account', 'help', 'about'].includes(item.id)
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>Customize your BabyTrack experience</Text>
        </View>

        {/* Baby Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          {otherSettings.filter(item => item.id === 'baby_profile').map((item) => (
            <SettingsItemComponent key={item.id} item={item} />
          ))}
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Summary</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="nutrition" size={24} color="#FF9500" />
              <Text style={styles.statValue}>8</Text>
              <Text style={styles.statLabel}>Feedings</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="happy" size={24} color="#34C759" />
              <Text style={styles.statValue}>6</Text>
              <Text style={styles.statLabel}>Diapers</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="moon" size={24} color="#5856D6" />
              <Text style={styles.statValue}>4</Text>
              <Text style={styles.statLabel}>Naps</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="medical" size={24} color="#FF3B30" />
              <Text style={styles.statValue}>2</Text>
              <Text style={styles.statLabel}>Medications</Text>
            </View>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          {notificationSettings.map((item) => (
            <SettingsItemComponent key={item.id} item={item} />
          ))}
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Preferences</Text>
          {appSettings.map((item) => (
            <SettingsItemComponent key={item.id} item={item} />
          ))}
        </View>

        {/* Data & Backup */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Backup</Text>
          {dataSettings.map((item) => (
            <SettingsItemComponent key={item.id} item={item} />
          ))}
        </View>

        {/* Account & Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account & Support</Text>
          {otherSettings.filter(item => !['baby_profile'].includes(item.id)).map((item) => (
            <SettingsItemComponent key={item.id} item={item} />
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
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
  },
  settingsItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#5B9BD5' + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  itemRight: {
    marginLeft: 16,
  },
});