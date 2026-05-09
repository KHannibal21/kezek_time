import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const inactiveColor = colorScheme === 'dark' ? '#8E8E93' : '#8E8E93';

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
      <Tabs
        screenOptions={{
          // Отключаем нативный заголовок — используем свои внутри экранов
          headerShown: false,
          
          // Активный цвет иконки/текста
          tabBarActiveTintColor: tintColor,
          tabBarInactiveTintColor: inactiveColor,
          
          // Тактильный отклик
          tabBarButton: HapticTab,
          
          // Стили таб-бара
          tabBarStyle: {
            backgroundColor: colorScheme === 'dark' ? '#343479' : '#FFFFFF',
            borderTopWidth: 0,
            elevation: 0,
            shadowOpacity: 0.1,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: -2 },
            shadowColor: '#000',
            height: Platform.OS === 'ios' ? 88 : 70,
            paddingBottom: Platform.OS === 'ios' ? 28 : 12,
            paddingTop: 8,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
          },
          
          // Стили иконок
          tabBarIconStyle: {
            marginBottom: -4,
          },
          
          // Стили текста
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '500',
            marginBottom: Platform.OS === 'ios' ? 0 : 4,
          },
          
          // Всегда показывать текст
          tabBarShowLabel: true,
        }}
      >
        {/* БАСТЫ БЕТ */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Басты',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={26}
                color={color}
              />
            ),
          }}
        />

        {/* ПАРАМЕТРЛЕРДІ ЕНГІЗУ */}
        <Tabs.Screen
          name="input"
          options={{
            title: 'Параметрлер',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'settings' : 'settings-outline'}
                size={26}
                color={color}
              />
            ),
          }}
        />

        {/* НӘТИЖЕ */}
        <Tabs.Screen
          name="result"
          options={{
            title: 'Нәтиже',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'bar-chart' : 'bar-chart-outline'}
                size={26}
                color={color}
              />
            ),
          }}
        />

        {/* АНЫҚТАМА */}
        <Tabs.Screen
          name="info"
          options={{
            title: 'Анықтама',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'information-circle' : 'information-circle-outline'}
                size={26}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}