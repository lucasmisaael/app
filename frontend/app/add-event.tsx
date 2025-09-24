import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

interface EventType {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const eventTypes: EventType[] = [
  {
    id: 'feeding',
    title: 'Feeding',
    subtitle: 'Breast milk, formula, or solid food',
    icon: 'nutrition',
    color: '#FF9500',
  },
  {
    id: 'diaper',
    title: 'Diaper Change',
    subtitle: 'Wet, dirty, or both',
    icon: 'happy',
    color: '#34C759',
  },
  {
    id: 'sleep',
    title: 'Sleep',
    subtitle: 'Nap or nighttime sleep',
    icon: 'moon',
    color: '#5856D6',
  },
  {
    id: 'medication',
    title: 'Medication',
    subtitle: 'Vitamins, medicine, or supplements',
    icon: 'medical',
    color: '#007AFF',
  },
  {
    id: 'vaccine',
    title: 'Vaccine',
    subtitle: 'Immunizations and shots',
    icon: 'medical-outline',
    color: '#FF3B30',
  },
  {
    id: 'appointment',
    title: 'Appointment',
    subtitle: 'Doctor visits and check-ups',
    icon: 'calendar',
    color: '#5AC8FA',
  },
];

export default function AddEventScreen() {
  const router = useRouter();
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [eventData, setEventData] = useState({
    timestamp: new Date(),
    notes: '',
    // Feeding specific
    feedingType: 'breast_left',
    duration: '',
    amount: '',
    // Diaper specific
    diaperType: 'wet',
    // Sleep specific
    sleepType: 'start',
    // Medication specific
    medicationName: '',
    dosage: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleEventSelect = (eventId: string) => {
    setSelectedEvent(eventId);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!selectedEvent) return;
    
    // Here you would save the data to your backend/storage
    console.log('Saving event:', selectedEvent, eventData);
    
    Alert.alert(
      'Event Saved',
      `Your ${eventTypes.find(e => e.id === selectedEvent)?.title} has been recorded successfully!`,
      [
        {
          text: 'OK',
          onPress: () => {
            setShowForm(false);
            setSelectedEvent(null);
            router.back();
          },
        },
      ]
    );
  };

  const renderEventForm = () => {
    const event = eventTypes.find(e => e.id === selectedEvent);
    if (!event) return null;

    return (
      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              onPress={() => setShowForm(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add {event.title}</Text>
            <TouchableOpacity 
              onPress={handleSave}
              style={styles.saveButton}
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formContainer}>
            {/* Timestamp */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Date & Time</Text>
              <TouchableOpacity 
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateText}>
                  {eventData.timestamp.toLocaleDateString()} at {' '}
                  {eventData.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Ionicons name="calendar" size={20} color="#5B9BD5" />
              </TouchableOpacity>
            </View>

            {/* Event-specific fields */}
            {selectedEvent === 'feeding' && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Feeding Type</Text>
                  <View style={styles.optionGroup}>
                    {[
                      { id: 'breast_left', label: 'Left Breast', icon: 'chevron-back' },
                      { id: 'breast_right', label: 'Right Breast', icon: 'chevron-forward' },
                      { id: 'bottle', label: 'Bottle', icon: 'wine' },
                    ].map((option) => (
                      <TouchableOpacity
                        key={option.id}
                        style={[
                          styles.optionButton,
                          eventData.feedingType === option.id && styles.optionButtonActive
                        ]}
                        onPress={() => setEventData({...eventData, feedingType: option.id})}
                      >
                        <Ionicons name={option.icon as any} size={20} color={
                          eventData.feedingType === option.id ? '#FFFFFF' : '#8E8E93'
                        } />
                        <Text style={[
                          styles.optionText,
                          eventData.feedingType === option.id && styles.optionTextActive
                        ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Duration (minutes)</Text>
                  <TextInput
                    style={styles.textInput}
                    value={eventData.duration}
                    onChangeText={(text) => setEventData({...eventData, duration: text})}
                    placeholder="e.g., 15"
                    keyboardType="numeric"
                  />
                </View>

                {eventData.feedingType === 'bottle' && (
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Amount (ml)</Text>
                    <TextInput
                      style={styles.textInput}
                      value={eventData.amount}
                      onChangeText={(text) => setEventData({...eventData, amount: text})}
                      placeholder="e.g., 120"
                      keyboardType="numeric"
                    />
                  </View>
                )}
              </>
            )}

            {selectedEvent === 'diaper' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Diaper Type</Text>
                <View style={styles.optionGroup}>
                  {[
                    { id: 'wet', label: 'Wet', icon: 'water' },
                    { id: 'dirty', label: 'Dirty', icon: 'leaf' },
                    { id: 'both', label: 'Both', icon: 'duplicate' },
                  ].map((option) => (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.optionButton,
                        eventData.diaperType === option.id && styles.optionButtonActive
                      ]}
                      onPress={() => setEventData({...eventData, diaperType: option.id})}
                    >
                      <Ionicons name={option.icon as any} size={20} color={
                        eventData.diaperType === option.id ? '#FFFFFF' : '#8E8E93'
                      } />
                      <Text style={[
                        styles.optionText,
                        eventData.diaperType === option.id && styles.optionTextActive
                      ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {selectedEvent === 'sleep' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Sleep Action</Text>
                <View style={styles.optionGroup}>
                  {[
                    { id: 'start', label: 'Start Sleep', icon: 'moon' },
                    { id: 'end', label: 'Wake Up', icon: 'sunny' },
                  ].map((option) => (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.optionButton,
                        eventData.sleepType === option.id && styles.optionButtonActive
                      ]}
                      onPress={() => setEventData({...eventData, sleepType: option.id})}
                    >
                      <Ionicons name={option.icon as any} size={20} color={
                        eventData.sleepType === option.id ? '#FFFFFF' : '#8E8E93'
                      } />
                      <Text style={[
                        styles.optionText,
                        eventData.sleepType === option.id && styles.optionTextActive
                      ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {(selectedEvent === 'medication' || selectedEvent === 'vaccine') && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>
                    {selectedEvent === 'medication' ? 'Medication Name' : 'Vaccine Name'}
                  </Text>
                  <TextInput
                    style={styles.textInput}
                    value={eventData.medicationName}
                    onChangeText={(text) => setEventData({...eventData, medicationName: text})}
                    placeholder={selectedEvent === 'medication' ? 'e.g., Vitamin D' : 'e.g., DTaP'}
                  />
                </View>
                
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Dosage</Text>
                  <TextInput
                    style={styles.textInput}
                    value={eventData.dosage}
                    onChangeText={(text) => setEventData({...eventData, dosage: text})}
                    placeholder="e.g., 400 IU or 0.5ml"
                  />
                </View>
              </>
            )}

            {/* Notes */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Notes (optional)</Text>
              <TextInput
                style={[styles.textInput, styles.notesInput]}
                value={eventData.notes}
                onChangeText={(text) => setEventData({...eventData, notes: text})}
                placeholder="Add any additional notes..."
                multiline
                numberOfLines={3}
              />
            </View>
          </ScrollView>

          {showDatePicker && (
            <DateTimePicker
              value={eventData.timestamp}
              mode="datetime"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  setEventData({...eventData, timestamp: selectedDate});
                }
              }}
            />
          )}
        </SafeAreaView>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="close" size={24} color="#8E8E93" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Event</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>What would you like to track?</Text>
        
        <View style={styles.eventsGrid}>
          {eventTypes.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={styles.eventCard}
              onPress={() => handleEventSelect(event.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.eventIcon, { backgroundColor: event.color }]}>
                <Ionicons name={event.icon} size={32} color="#FFFFFF" />
              </View>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventSubtitle}>{event.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {renderEventForm()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  scrollView: {
    flex: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginVertical: 20,
  },
  eventsGrid: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    marginBottom: 16,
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
  eventIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
    textAlign: 'center',
  },
  eventSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 16,
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
    backgroundColor: '#FFFFFF',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  saveButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  saveText: {
    fontSize: 16,
    color: '#5B9BD5',
    fontWeight: '600',
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  dateButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  optionGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    marginRight: 8,
    marginBottom: 8,
  },
  optionButtonActive: {
    backgroundColor: '#5B9BD5',
    borderColor: '#5B9BD5',
  },
  optionText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 8,
    fontWeight: '500',
  },
  optionTextActive: {
    color: '#FFFFFF',
  },
});