import React, { useContext } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppContext } from '../context/AppContext';

import Login from '../screens/Login';
import SignUpScreen from '../screens/SignUp/SignUpScreen';
import TabNavigator from './TabNavigator';
import EventDetail from '../screens/EventDetail';
import CreateEvent from '../screens/CreateEvent';
import EventAdmin from '../screens/EventAdmin';
import EventQRCode from '../screens/EventQRCode';
import QRScanner from '../screens/QRScanner';

const Stack = createNativeStackNavigator();

const headerStyle = { backgroundColor: '#0F62AC' };
const headerTintColor = '#fff';

const Routes = () => {
    const { user, loading, isAdmin } = useContext(AppContext);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator>
                {user ? (
                    <>
                        <Stack.Screen
                            name="Home"
                            component={TabNavigator}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="EventDetail"
                            component={EventDetail}
                            options={{ title: 'Detalhes do Evento', headerStyle, headerTintColor }}
                        />
                        {isAdmin && (
                            <>
                                <Stack.Screen
                                    name="CriarEvento"
                                    component={CreateEvent}
                                    options={{ title: 'Novo Evento', headerStyle, headerTintColor }}
                                />
                                <Stack.Screen
                                    name="EventAdmin"
                                    component={EventAdmin}
                                    options={{ title: 'Administrar Evento', headerStyle, headerTintColor }}
                                />
                                <Stack.Screen
                                    name="QRScanner"
                                    component={QRScanner}
                                    options={{
                                        title: 'Escanear Check-in',
                                        headerStyle,
                                        headerTintColor,
                                        presentation: 'fullScreenModal',
                                    }}
                                />
                            </>
                        )}
                        {!isAdmin && (
                            <Stack.Screen
                                name="EventQRCode"
                                component={EventQRCode}
                                options={{ title: 'Meu QR Code', headerStyle, headerTintColor }}
                            />
                        )}
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
                        <Stack.Screen
                            name="SignUp"
                            component={SignUpScreen}
                            options={{ title: 'Cadastrar usuário', headerStyle, headerTintColor }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default Routes;
