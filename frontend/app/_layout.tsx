import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}) {
  return <Ionicons size={24} style={{ marginBottom: -3 }} {...props} />;
}

function AddButton() {
  const router = useRouter();
  
  return (
    <TouchableOpacity 
      style={styles.addButton}
      onPress={() => router.push('/add-event')}
    >
      <Ionicons name="add" size={30} color="#fff" />
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#5B9BD5',
          tabBarInactiveTintColor: '#8E8E93',
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#F8F9FA',
            borderTopColor: '#E5E5E7',
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
        }}>
        
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
          }}
        />
        
        <Tabs.Screen
          name="feeding"
          options={{
            title: 'Feeding',
            tabBarIcon: ({ color }) => <TabBarIcon name="nutrition" color={color} />,
          }}
        />
        
        <Tabs.Screen
          name="diaper"
          options={{
            title: 'Diaper',
            tabBarIcon: ({ color }) => <TabBarIcon name="happy" color={color} />,
          }}
        />
        
        <Tabs.Screen
          name="sleep"
          options={{
            title: 'Sleep',
            tabBarIcon: ({ color }) => <TabBarIcon name="moon" color={color} />,
          }}
        />
        
        <Tabs.Screen
          name="health"
          options={{
            title: 'Health',
            tabBarIcon: ({ color }) => <TabBarIcon name="medical" color={color} />,
          }}
        />
        
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color }) => <TabBarIcon name="settings" color={color} />,
          }}
        />
      </Tabs>
      
      <AddButton />
    </>
  );
}

const styles = StyleSheet.create({
  addButton: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#5B9BD5',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 1000,
  },
});