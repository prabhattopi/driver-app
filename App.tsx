import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
// NEW MODULAR IMPORTS
import { getAuth, onAuthStateChanged, FirebaseAuthTypes } from '@react-native-firebase/auth';
import LoginScreen from './src/screens/LoginScreen';
import PhoneOTPScreen from './src/screens/PhoneOTPScreen';
import DeliveriesScreen from './src/screens/DeliveriesScreen';
import OptimisedRouteScreen from './src/screens/OptimisedRouteScreen';

export type RootStackParamList = {
  Login: undefined;
  PhoneOTP: undefined;
  Deliveries: undefined;
  OptimisedRoute: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const auth = getAuth(); // Initialize auth the new way

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);

  useEffect(() => {
    // New modular syntax
    const subscriber = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (initializing) setInitializing(false);
    });
    return subscriber;
  }, []);

  if (initializing) return null;

  return (
    <NavigationContainer>
     <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          // 1. Not logged in -> Show Login
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          // 2. Logged in -> Show App Screens
          <>
           
            {!user.phoneNumber && <Stack.Screen name="PhoneOTP" component={PhoneOTPScreen} />}
            
           
            <Stack.Screen name="Deliveries" component={DeliveriesScreen} />
            <Stack.Screen name="OptimisedRoute" component={OptimisedRouteScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}