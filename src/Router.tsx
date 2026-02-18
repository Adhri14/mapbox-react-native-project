import { createNativeBottomTabNavigator } from '@bottom-tabs/react-navigation';
import { NavigationContainer } from '@react-navigation/native';
import * as React from 'react';
import Home from './screens/Home';
import Settings from './screens/Settings';

const Tab = createNativeBottomTabNavigator();

export default function Router() {
    return (
        <NavigationContainer>
            <Tab.Navigator>
                <Tab.Screen
                    name="Home"
                    component={Home}
                    options={{
                        tabBarIcon: () => ({ sfSymbol: 'book' }),
                    }}
                />
                <Tab.Screen
                    name="Settings"
                    component={Settings}
                    options={{
                        tabBarIcon: () => ({ sfSymbol: 'gear' }),
                    }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
}