import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import UserProfile from '../screens/UserProfile';
import UserAdmin from '../screens/UserAdmin';
import { EventList } from '../screens/EventListScreen';
import UserEventsList from '../screens/UserEventList';
import { AppContext } from '../context/AppContext';

const Tab = createBottomTabNavigator();

const ICONS = {
    Eventos:        ['calendar',     'calendar-outline'],
    'Meus Eventos': ['list',         'list-outline'],
    Usuários:       ['people',       'people-outline'],
    Perfil:         ['person',       'person-outline'],
};

const TabNavigator = () => {
    const { isAdmin } = useContext(AppContext);

    return (
        <Tab.Navigator
            initialRouteName="Eventos"
            screenOptions={({ route }) => ({
                headerStyle: { backgroundColor: '#0F62AC' },
                headerTintColor: '#fff',
                tabBarActiveTintColor: '#0F62AC',
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: { backgroundColor: '#fff' },
                tabBarIcon: ({ focused, color, size }) => {
                    const [active, inactive] = ICONS[route.name] ?? ['ellipse', 'ellipse-outline'];
                    return <Ionicons name={focused ? active : inactive} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Eventos" component={EventList} />

            {isAdmin ? (
                <Tab.Screen name="Usuários" component={UserAdmin} />
            ) : (
                <Tab.Screen name="Meus Eventos" component={UserEventsList} />
            )}

            <Tab.Screen name="Perfil" component={UserProfile} />
        </Tab.Navigator>
    );
};

export default TabNavigator;
