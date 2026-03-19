// src/screens/DeliveriesScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import messaging from '@react-native-firebase/messaging';

// Define the shape of our delivery data
export interface Delivery {
  id: string;
  orderId: string;
  customerName: string;
  address: string;
  status: string;
  latitude: number;
  longitude: number;
}

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Deliveries'>;
};

export default function DeliveriesScreen({ navigation }: Props) {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Setup Push Notifications
  useEffect(() => {
    const setupNotifications = async () => {
      const driverId = auth().currentUser?.uid;
      if (!driverId) return;

      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        const token = await messaging().getToken();
        console.log("FCM Token:", token);

        await firestore().collection('drivers').doc(driverId).set({
          fcmToken: token,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
      }
    };

    setupNotifications();

    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert(
        remoteMessage.notification?.title || 'New Notification', 
        remoteMessage.notification?.body || 'You have a new message.'
      );
    });

    return unsubscribe;
  }, []);

  // 2. Fetch Pending Deliveries
  useEffect(() => {
    const driverId = auth().currentUser?.uid;
    if (!driverId) return;

    const subscriber = firestore()
      .collection('deliveries')
      .where('driverId', '==', driverId)
      .where('status', '==', 'PENDING')
      .onSnapshot(
        (querySnapshot) => {
          const deliveriesData: Delivery[] = [];
          
          if (querySnapshot) {
            querySnapshot.forEach((documentSnapshot: any) => {
              deliveriesData.push({
                id: documentSnapshot.id,
                ...(documentSnapshot.data() as Omit<Delivery, 'id'>),
              });
            });
          }
          
          setDeliveries(deliveriesData);
          setLoading(false);
        },
        (error) => {
          console.error("Firestore Error:", error);
          setLoading(false);
        }
      );

    return () => subscriber();
  }, []);

  const renderDeliveryItem = ({ item }: { item: Delivery }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>#{item.orderId}</Text>
        <Text style={styles.statusBadge}>{item.status}</Text>
      </View>
      <Text style={styles.customerName}>{item.customerName}</Text>
      <Text style={styles.address}>{item.address}</Text>
    </View>
  );

  // 3. Generate Scrambled Dummy Data to Prove Optimization Works
  const generateDummyData = async () => {
    const driverId = auth().currentUser?.uid; 
    if (!driverId) return;

    setLoading(true);
    const deliveriesRef = firestore().collection('deliveries');

    // These points are deliberately completely out of order geographically!
    const dummyData = [
      {
        orderId: 'ORD-1101',
        customerName: 'High Park Delivery',
        address: '1873 Bloor St W, Toronto, ON',
        status: 'PENDING',
        driverId: driverId,
        latitude: 43.6536,
        longitude: -79.4668,
      },
      {
        orderId: 'ORD-1102',
        customerName: 'Distillery District Drop',
        address: '9 Trinity St, Toronto, ON',
        status: 'PENDING',
        driverId: driverId,
        latitude: 43.6503,
        longitude: -79.3596,
      },
      {
        orderId: 'ORD-1103',
        customerName: 'Eaton Centre Fast Track',
        address: '218 Yonge St, Toronto, ON',
        status: 'PENDING',
        driverId: driverId,
        latitude: 43.6544,
        longitude: -79.3807,
      },
      {
        orderId: 'ORD-1104',
        customerName: 'CN Tower Express',
        address: '290 Bremner Blvd, Toronto, ON',
        status: 'PENDING',
        driverId: driverId,
        latitude: 43.6426,
        longitude: -79.3871,
      }
    ];

    try {
      for (const item of dummyData) {
        await deliveriesRef.add(item); 
      }
      Alert.alert('Success', 'Scrambled test data injected!'); 
    } catch (error) {
      console.error("Error adding document: ", error);
      Alert.alert('Error', 'Failed to add data.'); 
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Deliveries</Text>
        <TouchableOpacity onPress={() => auth().signOut()}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      
      {/* SEED BUTTON - Shows up only when list is empty */}
      {deliveries.length === 0 && (
        <TouchableOpacity 
          style={{ backgroundColor: '#0050b3', padding: 15, margin: 15, borderRadius: 8, alignItems: 'center' }} 
          onPress={generateDummyData}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Generate Test Deliveries</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={deliveries}
        keyExtractor={(item) => item.id}
        renderItem={renderDeliveryItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={<Text style={styles.emptyText}>No pending deliveries.</Text>}
      />

      {deliveries.length > 0 && (
        <TouchableOpacity 
          style={styles.optimiseButton}
          onPress={() => navigation.navigate('OptimisedRoute')}
        >
          <Text style={styles.optimiseButtonText}>View Optimised Route</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff', paddingTop: 60 },
  title: { fontSize: 22, fontWeight: 'bold' },
  logoutText: { color: 'red', fontSize: 16, marginTop: 4 },
  listContainer: { padding: 15, paddingBottom: 100 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  orderId: { fontWeight: 'bold', fontSize: 16 },
  statusBadge: { backgroundColor: '#e6f7ff', color: '#0050b3', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5, fontSize: 12, fontWeight: 'bold' },
  customerName: { fontSize: 18, marginBottom: 5 },
  address: { color: '#666', fontSize: 14 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#888', fontSize: 16 },
  optimiseButton: { position: 'absolute', bottom: 60, left: 20, right: 20, backgroundColor: '#000', padding: 18, borderRadius: 10, alignItems: 'center' },
  optimiseButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});