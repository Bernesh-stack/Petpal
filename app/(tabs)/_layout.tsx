import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  COLORS,
  TAB_BAR_COLORS,
  TAB_BAR_STYLES,
} from '@/constants/theme';

const ICON_SIZE = 23;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'web' ? 10 : 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: 'bottom',
        tabBarActiveTintColor: TAB_BAR_COLORS.active,
        tabBarInactiveTintColor: TAB_BAR_COLORS.inactive,
        tabBarActiveBackgroundColor: 'transparent',
        tabBarInactiveBackgroundColor: 'transparent',
        tabBarHideOnKeyboard: true,
        tabBarButton: ({
          children,
          onPress,
          onLongPress,
          style,
          testID,
          accessibilityState,
          accessibilityLabel,
          'aria-selected': ariaSelected,
        }) => (
          <Pressable
            onPress={onPress}
            onLongPress={onLongPress}
            testID={testID}
            accessibilityRole="tab"
            accessibilityState={accessibilityState}
            accessibilityLabel={accessibilityLabel}
            aria-selected={ariaSelected}
            android_ripple={{ color: 'transparent' }}
            style={({ pressed }) => [style, pressed && { opacity: 0.7 }]}
          >
            {children}
          </Pressable>
        ),
        tabBarLabel: ({ focused, color, children }) => (
          <Text
            numberOfLines={1}
            style={[
              TAB_BAR_STYLES.label,
              {
                color: focused ? TAB_BAR_COLORS.active : color,
                fontWeight: focused ? '600' : '500',
              },
            ]}
          >
            {children}
          </Text>
        ),
        sceneStyle: {
          backgroundColor: COLORS.background,
        },
        tabBarStyle: [
          TAB_BAR_STYLES.bar,
          {
            height: 58 + bottomPadding,
            paddingBottom: bottomPadding,
          },
        ],
        tabBarItemStyle: TAB_BAR_STYLES.item,
        tabBarLabelStyle: TAB_BAR_STYLES.label,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? 'house.fill' : 'house',
                android: 'home',
                web: 'home',
              }}
              tintColor={color}
              size={ICON_SIZE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="pets"
        options={{
          title: 'My Pets',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? 'pawprint.fill' : 'pawprint',
                android: 'pets',
                web: 'pets',
              }}
              tintColor={color}
              size={ICON_SIZE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="care"
        options={{
          title: 'Care',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? 'heart.fill' : 'heart',
                android: focused ? 'favorite' : 'favorite_border',
                web: focused ? 'favorite' : 'favorite_border',
              }}
              tintColor={color}
              size={ICON_SIZE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'calendar',
                android: 'calendar_today',
                web: 'calendar_today',
              }}
              tintColor={color}
              size={ICON_SIZE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={{
                ios: focused ? 'person.fill' : 'person',
                android: focused ? 'person' : 'person_outline',
                web: focused ? 'person' : 'person_outline',
              }}
              tintColor={color}
              size={ICON_SIZE}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="Vaccination"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="two"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
