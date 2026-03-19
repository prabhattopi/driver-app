// src/screens/PhoneOTPScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';
import { useNavigation } from '@react-navigation/native'; // <-- ADD THIS
export default function PhoneOTPScreen() {
  // I pre-filled your test number here to save you time during the video!
  const [phoneNumber, setPhoneNumber] = useState('+12345678'); 
  const [code, setCode] = useState('');
  const [confirm, setConfirm] = useState<any>(null);
  const [loading, setLoading] = useState(false);
const navigation = useNavigation<any>();
  // 1. Send the OTP
  const sendOTP = async () => {
    if (!phoneNumber) return Alert.alert('Error', 'Please enter a phone number');
    setLoading(true);
    try {
      const confirmation = await auth().signInWithPhoneNumber(phoneNumber);
      setConfirm(confirmation);
    } catch (error: any) {
      Alert.alert('Error sending OTP', error.message);
    } finally {
      setLoading(false);
    }
  };


  // 2. Verify the OTP and LINK it to the email account
  const verifyOTP = async () => {
    if (!code || !confirm) return Alert.alert('Error', 'Please enter the code');
    setLoading(true);
    try {
      const credential = auth.PhoneAuthProvider.credential(confirm.verificationId, code);
      await auth().currentUser?.linkWithCredential(credential);
      await auth().currentUser?.reload();

   
      navigation.replace('Deliveries');

    } catch (error: any) {
      console.error("Verification error:", error);
      Alert.alert('Verification Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify Phone Number</Text>
      <Text style={styles.subtitle}>Please link your phone number to continue.</Text>

      {!confirm ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Phone Number (e.g. +12345678)"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
          <TouchableOpacity style={styles.button} onPress={sendOTP} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Send OTP'}</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Enter 6-digit OTP (123456)"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
          />
          <TouchableOpacity style={styles.button} onPress={verifyOTP} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Verifying...' : 'Verify & Login'}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, marginBottom: 20, borderRadius: 8, fontSize: 16, backgroundColor: '#f9f9f9' },
  button: { backgroundColor: '#0050b3', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});