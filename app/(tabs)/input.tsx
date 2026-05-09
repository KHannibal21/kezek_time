import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Константы
const MIN_PEOPLE = 1;
const MAX_PEOPLE = 100;
const MIN_SERVICE_TIME = 10;
const MAX_SERVICE_TIME = 120;
const MIN_WINDOWS = 1;
const MAX_WINDOWS = 10;
const DEFAULT_PEOPLE = 15;
const DEFAULT_SERVICE_TIME = 45;
const DEFAULT_WINDOWS = 2;

// Пресеты ситуаций
const PRESETS = [
  {
    label: '🍞 Таңертең',
    people: 8,
    serviceTime: 40,
    windows: 2,
    lambda: '3.0',
  },
  {
    label: '🏃 Үлкен үзіліс',
    people: 30,
    serviceTime: 50,
    windows: 3,
    lambda: '8.0',
  },
  {
    label: '🍲 Түскі ас',
    people: 20,
    serviceTime: 45,
    windows: 2,
    lambda: '5.5',
  },
];

export default function InputScreen() {
  // ---------- Состояния параметров ----------
  const [people, setPeople] = useState(DEFAULT_PEOPLE);
  const [serviceTime, setServiceTime] = useState(DEFAULT_SERVICE_TIME);
  const [windows, setWindows] = useState(DEFAULT_WINDOWS);
  const [lambda, setLambda] = useState(''); // пусто = только текущая очередь

  // ---------- Состояния ошибок валидации ----------
  const [errors, setErrors] = useState({
    people: false,
    serviceTime: false,
    windows: false,
    lambda: false,
  });

  // ---------- Валидация ----------
  const validateInputs = useMemo(() => {
    const newErrors = {
      people: people < MIN_PEOPLE || people > MAX_PEOPLE,
      serviceTime: serviceTime < MIN_SERVICE_TIME || serviceTime > MAX_SERVICE_TIME,
      windows: windows < MIN_WINDOWS || windows > MAX_WINDOWS,
      lambda: lambda !== '' && (isNaN(Number(lambda)) || Number(lambda) <= 0),
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  }, [people, serviceTime, windows, lambda]);

  // ---------- Изменение значений с кнопками +/- ----------
  const changePeople = (delta: number) => {
    setPeople((prev) => Math.min(MAX_PEOPLE, Math.max(MIN_PEOPLE, prev + delta)));
  };

  const changeServiceTime = (delta: number) => {
    setServiceTime((prev) =>
      Math.min(MAX_SERVICE_TIME, Math.max(MIN_SERVICE_TIME, prev + delta))
    );
  };

  const changeWindows = (delta: number) => {
    setWindows((prev) => Math.min(MAX_WINDOWS, Math.max(MIN_WINDOWS, prev + delta)));
  };

  // ---------- Применение пресета ----------
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setPeople(preset.people);
    setServiceTime(preset.serviceTime);
    setWindows(preset.windows);
    setLambda(preset.lambda);
  };

  // ---------- Обработка расчёта ----------
  const handleCalculate = () => {
    if (!validateInputs) {
      Alert.alert('Қате', 'Параметрлерді дұрыс енгізіңіз');
      return;
    }

    // Передаём параметры на экран результата
    router.push({
      pathname: '/result',
      params: {
        people: String(people),
        serviceTime: String(serviceTime),
        windows: String(windows),
        lambda: lambda || '', // пустая строка = нет λ
      },
    });
  };

  // ---------- Очистка поля lambda ----------
  const clearLambda = () => setLambda('');

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom', 'top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ЗАГОЛОВОК */}
        <View style={styles.header}>
          <Ionicons name="settings-outline" size={36} color="#2f95dc" />
          <Text style={styles.headerTitle}>Есептеу параметрлері</Text>
          <Text style={styles.headerSubtitle}>
            Кезек уақытын дәл есептеу үшін мәліметтерді толтырыңыз
          </Text>
        </View>

        {/* БЫСТРЫЕ ПРЕСЕТЫ */}
        <View style={styles.presetContainer}>
          <Text style={styles.sectionTitle}>📋 Жылдам таңдау</Text>
          <View style={styles.presetRow}>
            {PRESETS.map((preset, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.presetButton}
                onPress={() => applyPreset(preset)}
                activeOpacity={0.7}
              >
                <Text style={styles.presetLabel}>{preset.label}</Text>
                <Text style={styles.presetDesc}>
                  {preset.people} адам · {preset.windows} терезе
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ОСНОВНЫЕ ПАРАМЕТРЫ */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔧 Негізгі параметрлер</Text>

          {/* Количество людей */}
          <View style={styles.controlGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.controlLabel}>👥 Кезектегі адам саны</Text>
              {errors.people && (
                <Text style={styles.errorText}>
                  {MIN_PEOPLE}–{MAX_PEOPLE} аралығында
                </Text>
              )}
            </View>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changePeople(-1)}
              >
                <Ionicons name="remove" size={24} color="#2f95dc" />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{people}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changePeople(1)}
              >
                <Ionicons name="add" size={24} color="#2f95dc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Время обслуживания */}
          <View style={styles.controlGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.controlLabel}>⏱️ Бір адамға қызмет көрсету уақыты (сек)</Text>
              {errors.serviceTime && (
                <Text style={styles.errorText}>
                  {MIN_SERVICE_TIME}–{MAX_SERVICE_TIME} сек
                </Text>
              )}
            </View>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changeServiceTime(-5)}
              >
                <Ionicons name="remove" size={24} color="#2f95dc" />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{serviceTime}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changeServiceTime(5)}
              >
                <Ionicons name="add" size={24} color="#2f95dc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Количество окон */}
          <View style={styles.controlGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.controlLabel}>🍽️ Қызмет көрсету терезелері</Text>
              {errors.windows && (
                <Text style={styles.errorText}>
                  {MIN_WINDOWS}–{MAX_WINDOWS} терезе
                </Text>
              )}
            </View>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changeWindows(-1)}
              >
                <Ionicons name="remove" size={24} color="#2f95dc" />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{windows}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changeWindows(1)}
              >
                <Ionicons name="add" size={24} color="#2f95dc" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* РАСШИРЕННЫЙ ПАРАМЕТР — ИНТЕНСИВНОСТЬ ПОТОКА */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Жүйе талдауы (қосымша)</Text>
          <Text style={styles.cardDescription}>
            Бұл параметр жүйенің жүктемесін, орташа кезек ұзындығын және ұсыныстарды есептеу үшін қолданылады.
            {'\n'}• Егер бос қалдырсаңыз – тек қазіргі кезек бойынша уақыт көрсетіледі.
            {'\n'}• Егер толтырсаңыз – қосымша талдау және кеңестер беріледі.
            {'\n\n'}💡 Күту уақыты әрқашан қазіргі кезек бойынша есептеледі!
          </Text>

          <View style={styles.controlGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.controlLabel}>
                🚶 Адамдардың келу жиілігі (адам/мин)
              </Text>
              {errors.lambda && (
                <Text style={styles.errorText}>0-ден үлкен сан</Text>
              )}
            </View>
            <View style={styles.lambdaInputContainer}>
              <TextInput
                style={[
                  styles.lambdaInput,
                  errors.lambda && styles.lambdaInputError,
                ]}
                value={lambda}
                onChangeText={setLambda}
                placeholder="Мысалы: 4.5"
                keyboardType="numeric"
                returnKeyType="done"
              />
              {lambda !== '' && (
                <TouchableOpacity onPress={clearLambda} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* КНОПКА РАСЧЁТА */}
        <TouchableOpacity
          style={[styles.calcButton, !validateInputs && styles.calcButtonDisabled]}
          onPress={handleCalculate}
          disabled={!validateInputs}
          activeOpacity={0.8}
        >
          <Text style={styles.calcButtonText}>Есептеу</Text>
          <Ionicons name="calculator-outline" size={24} color="#fff" />
        </TouchableOpacity>

        {/* ПРИМЕЧАНИЕ */}
        <Text style={styles.note}>
          * Нақты есептеу – M/M/c математикалық моделі (кезек теориясы)
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fa',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a2e3b',
    marginTop: 8,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#5f6c7a',
    textAlign: 'center',
  },
  presetContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
    marginBottom: 12,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  presetButton: {
    flex: 1,
    backgroundColor: '#eef6ff',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d0e3f0',
  },
  presetLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e4b6a',
    marginBottom: 4,
  },
  presetDesc: {
    fontSize: 12,
    color: '#2f95dc',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a2e3b',
    marginBottom: 20,
  },
  cardDescription: {
    fontSize: 14,
    color: '#5f6c7a',
    marginBottom: 20,
    lineHeight: 20,
  },
  controlGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  labelContainer: {
    flex: 1,
    marginRight: 12,
  },
  controlLabel: {
    fontSize: 16,
    color: '#2c3e50',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#d32f2f',
    marginTop: 2,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  counterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f0f3f6',
  },
  counterValue: {
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
    minWidth: 60,
    textAlign: 'center',
  },
  lambdaInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    width: 140,
  },
  lambdaInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a2e3b',
  },
  lambdaInputError: {
    borderColor: '#d32f2f',
  },
  clearButton: {
    padding: 4,
  },
  calcButton: {
    backgroundColor: '#2f95dc',
    borderRadius: 18,
    marginHorizontal: 20,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
    shadowColor: '#2f95dc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  calcButtonDisabled: {
    backgroundColor: '#a0c4e5',
    shadowOpacity: 0,
    elevation: 0,
  },
  calcButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  note: {
    marginHorizontal: 20,
    fontSize: 13,
    color: '#8a9aa8',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});