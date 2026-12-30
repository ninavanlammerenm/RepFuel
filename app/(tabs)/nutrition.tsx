import { localDate } from '@/lib/date';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { useWater } from '@/lib/useWater';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { locale, t, useLanguage } from '../../lib/i18n';
import { AnimatedFill } from '../../components/animated-fill';
import { Icon } from '../../components/icon';
import * as Haptics from 'expo-haptics';
import { Colors, useColors, useStyles } from '../../lib/theme';

const TARGET_WATER = 8;

const MEALS = [
  { id: 'Breakfast', label: 'Breakfast' },
  { id: 'Lunch', label: 'Lunch' },
  { id: 'Dinner', label: 'Dinner' },
  { id: 'Snacks', label: 'Snacks' },
];

type NutritionLog = {
  id: string;
  meal_type: string;
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  image_url?: string;
};

function ProgressBar({ current, target, color }: { current: number; target: number; color: string }) {
  const styles = useStyles(makeStyles);
  const percentage = Math.min((current / target) * 100, 100);
  return (
    <View style={styles.progressBarBackground}>
      <AnimatedFill percent={percentage} style={[styles.progressBarFill, { backgroundColor: color }]} />
    </View>
  );
}

function MacroRing({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  const size = 80;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(current / target, 1);
  const strokeDashoffset = circumference * (1 - percentage);

  return (
    <View style={styles.macroRingItem}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.border}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={{ alignItems: 'center' }}>
          <Text style={[styles.macroRingNumber, { color }]}>{current.toFixed(0)}</Text>
          <Text style={styles.macroRingUnit}>g</Text>
        </View>
      </View>
      <Text style={styles.macroRingLabel}>{label}</Text>
      <Text style={styles.macroRingTarget}>/ {target}g</Text>
    </View>
  );
}

function formatDateLabel(dateStr: string): string {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const todayStr = localDate(today);
  const yesterdayStr = localDate(yesterday);

  if (dateStr === todayStr) return t('Today');
  if (dateStr === yesterdayStr) return t('Yesterday');

  const date = new Date(dateStr);
  return date.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
}

function getDateString(date: Date): string {
  return localDate(date);
}

export default function NutritionScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const { profile } = useProfile();
  const TARGET_CALORIES = profile?.daily_calories || 2000;
  const TARGET_PROTEIN = profile?.daily_protein || 150;
  const TARGET_CARBS = profile?.daily_carbs || 225;
  const TARGET_FAT = profile?.daily_fat || 55;
  const [logs, setLogs] = useState<NutritionLog[]>([]);

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(getDateString(today));
  const [water, setWater] = useWater(selectedDate);

  useFocusEffect(
    useCallback(() => {
      fetchLogs(selectedDate);
    }, [selectedDate])
  );

  const fetchLogs = async (date: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('nutrition_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', date);

    if (!error && data) setLogs(data);
  };

  const goToPreviousDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(getDateString(date));
  };

  const goToNextDay = () => {
    const todayStr = getDateString(today);
    if (selectedDate >= todayStr) return; // Niet verder dan vandaag
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(getDateString(date));
  };

  const isToday = selectedDate === getDateString(today);

  const totalCalories = logs.reduce((sum, l) => sum + (l.calories || 0), 0);
  const totalProtein = logs.reduce((sum, l) => sum + (l.protein || 0), 0);
  const totalCarbs = logs.reduce((sum, l) => sum + (l.carbs || 0), 0);
  const totalFat = logs.reduce((sum, l) => sum + (l.fat || 0), 0);

  const logsForMeal = (mealType: string) => logs.filter(l => l.meal_type === mealType);
  const caloriesForMeal = (mealType: string) =>
    logsForMeal(mealType).reduce((sum, l) => sum + (l.calories || 0), 0);

  const addWater = (index: number) => {
    if (index + 1 === water) {
      setWater(water - 1);
    } else {
      setWater(index + 1);
    }
  };

  const deleteLog = (log: NutritionLog) => {
    Alert.alert(t('Delete this item?'), log.food_name, [
      { text: t('Cancel'), style: 'cancel' },
      {
        text: t('Delete'),
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('nutrition_logs').delete().eq('id', log.id);
          if (error) Alert.alert(t('Something went wrong, try again.'));
          fetchLogs(selectedDate);
        },
      },
    ]);
  };

  const caloriesRemaining = TARGET_CALORIES - totalCalories;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.title}>{t('Nutrition')}</Text>
          <TouchableOpacity onPress={() => router.push('/nutrition/week' as any)} hitSlop={12} accessibilityRole="button">
            <Text style={{ color: colors.greenText, fontSize: 15, fontWeight: 'bold' }}>{t('Week')} ›</Text>
          </TouchableOpacity>
        </View>

        {/* Datum navigator */}
        <View style={styles.dateNav}>
          <TouchableOpacity style={styles.dateNavArrow} onPress={goToPreviousDay}>
            <Text style={styles.dateNavArrowText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.dateNavLabel}>{formatDateLabel(selectedDate)}</Text>
          <TouchableOpacity
            style={[styles.dateNavArrow, isToday && styles.dateNavArrowDisabled]}
            onPress={goToNextDay}
            disabled={isToday}
          >
            <Text style={[styles.dateNavArrowText, isToday && styles.dateNavArrowTextDisabled]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Calorie kaart */}
        <View style={styles.calorieCard}>
          <View style={styles.calorieTopRow}>
            <View style={styles.calorieBlock}>
              <Text style={styles.calorieBigNumber}>{totalCalories}</Text>
              <Text style={styles.calorieSubLabel}>{t('eaten')}</Text>
            </View>
            <View style={styles.calorieDivider} />
            <View style={styles.calorieBlock}>
              <Text style={[styles.calorieBigNumber, { color: caloriesRemaining >= 0 ? colors.greenText : colors.redText }]}>
                {Math.abs(caloriesRemaining)}
              </Text>
              <Text style={styles.calorieSubLabel}>
                {caloriesRemaining >= 0 ? t('remaining') : t('over goal')}
              </Text>
            </View>
            <View style={styles.calorieDivider} />
            <View style={styles.calorieBlock}>
              <Text style={styles.calorieBigNumber}>{TARGET_CALORIES}</Text>
              <Text style={styles.calorieSubLabel}>{t('goal')}</Text>
            </View>
          </View>
          <ProgressBar current={totalCalories} target={TARGET_CALORIES} color="#22C55E" />
        </View>

        {/* Macro cirkels */}
        <View style={styles.macroRingRow}>
          <MacroRing label={t('Protein')} current={totalProtein} target={TARGET_PROTEIN} color={colors.mint} />
          <MacroRing label={t('Carbs')} current={totalCarbs} target={TARGET_CARBS} color={colors.violet} />
          <MacroRing label={t('Fat')} current={totalFat} target={TARGET_FAT} color={colors.amber} />
        </View>

        {/* Water */}
        <View style={styles.waterCard}>
          <View style={styles.waterTitleRow}>
            <Text style={styles.waterTitle}>{t('Water')}</Text>
            <Text style={styles.waterCount}>{water} / {TARGET_WATER}{' '}{t('glasses')}</Text>
          </View>
          <View style={styles.waterRow}>
            {Array.from({ length: TARGET_WATER }).map((_, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.waterGlass, i < water && styles.waterGlassFilled]}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  addWater(i);
                }}
              >
                <Icon name={i < water ? 'water' : 'water-outline'} color={i < water ? '#60A5FA' : colors.subtle} />
              </TouchableOpacity>
            ))}
          </View>
          {water === TARGET_WATER && (
            <Text style={styles.waterDone}>{t('Daily goal reached!')}</Text>
          )}
        </View>

        {/* Maaltijden */}
        <Text style={styles.sectionTitle}>{t('Meals')}</Text>

        {MEALS.map((meal) => {
          const mealLogs = logsForMeal(meal.id);
          const mealCalories = caloriesForMeal(meal.id);

          return (
            <View key={meal.id} style={styles.mealCard}>
              <View style={styles.mealHeader}>
                <Text style={styles.mealName}>{t(meal.label)}</Text>
                <Text style={[styles.mealCalories, mealCalories > 0 && styles.mealCaloriesActive]}>
                  {mealCalories} kcal
                </Text>
              </View>

              {mealLogs.map((log) => (
                <View key={log.id} style={styles.foodRow}>
                  <View style={styles.foodImageWrapper}>
                    {log.image_url ? (
                      <Image source={{ uri: log.image_url }} style={styles.foodImage} />
                    ) : (
                      <View style={styles.foodImagePlaceholder}>
                        <Text style={styles.foodImagePlaceholderText}>
                          {log.food_name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.foodInfo}
                    onPress={() => router.push(`/nutrition/edit-log?id=${log.id}` as any)}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('Edit meal')}: ${log.food_name}`}
                  >
                    <Text style={styles.foodName} numberOfLines={1}>{log.food_name}</Text>
                    <View style={styles.foodMacroRow}>
                      <Text style={[styles.foodMacroTag, { color: colors.greenText }]}>{log.calories} kcal</Text>
                      <Text style={styles.foodMacroDot}>·</Text>
                      <Text style={[styles.foodMacroTag, { color: colors.mint }]}>P {log.protein}g</Text>
                      <Text style={styles.foodMacroDot}>·</Text>
                      <Text style={[styles.foodMacroTag, { color: colors.violet }]}>C {log.carbs}g</Text>
                      <Text style={styles.foodMacroDot}>·</Text>
                      <Text style={[styles.foodMacroTag, { color: colors.amber }]}>F {log.fat}g</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => deleteLog(log)} style={styles.deleteButton}>
                    <Icon name="close" color={colors.subtle} />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Alleen + Add food tonen als het vandaag is */}
              {isToday && (
                <TouchableOpacity
                  style={styles.addFoodButton}
                  onPress={() => router.push(`/nutrition/add-food?meal=${meal.id}` as any)}
                >
                  <Text style={styles.addFoodText}>{t('+ Add food')}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 60 },
  title: { fontSize: 34, fontWeight: 'bold', color: colors.text, marginBottom: 16, letterSpacing: 0.5 },

  // Datum navigator
  dateNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.card, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  dateNavArrow: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  dateNavArrowDisabled: { opacity: 0.3 },
  dateNavArrowText: { color: colors.text, fontSize: 26, fontWeight: '300' },
  dateNavArrowTextDisabled: { color: colors.faint },
  dateNavLabel: { fontSize: 16, fontWeight: 'bold', color: colors.text },

  // Calorie kaart
  calorieCard: { backgroundColor: colors.card, borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  calorieTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  calorieBlock: { flex: 1, alignItems: 'center' },
  calorieBigNumber: { fontSize: 24, fontWeight: 'bold', color: colors.text, textAlign: 'center' },
  calorieSubLabel: { fontSize: 11, color: colors.subtle, textAlign: 'center', marginTop: 2 },
  calorieDivider: { width: 1, height: 40, backgroundColor: colors.border },

  // Progress bar
  progressBarBackground: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: 8, borderRadius: 4 },

  // Macro ringen
  macroRingRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 10 },
  macroRingItem: { flex: 1, backgroundColor: colors.card, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  macroRingNumber: { fontSize: 15, fontWeight: 'bold' },
  macroRingUnit: { fontSize: 10, color: colors.subtle },
  macroRingLabel: { fontSize: 12, fontWeight: 'bold', color: colors.text, marginTop: 8, marginBottom: 2 },
  macroRingTarget: { fontSize: 11, color: colors.faint },

  // Water
  waterCard: { backgroundColor: colors.card, borderRadius: 20, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: colors.border },
  waterTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  waterTitle: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  waterCount: { fontSize: 13, color: colors.subtle },
  waterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  waterGlass: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.waterEmpty, alignItems: 'center', justifyContent: 'center' },
  waterGlassFilled: { backgroundColor: colors.waterFull },
  waterDone: { color: colors.greenText, fontSize: 13, marginTop: 10, fontWeight: 'bold', textAlign: 'center' },

  // Maaltijden
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  mealCard: { backgroundColor: colors.card, borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  mealName: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  mealCalories: { fontSize: 13, color: colors.faint },
  mealCaloriesActive: { color: colors.greenText },

  // Food rij
  foodRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border, gap: 12 },
  foodImageWrapper: { width: 44, height: 44 },
  foodImage: { width: 44, height: 44, borderRadius: 10 },
  foodImagePlaceholder: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#22C55E22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#22C55E44' },
  foodImagePlaceholderText: { color: colors.greenText, fontSize: 18, fontWeight: 'bold' },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  foodMacroRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  foodMacroTag: { fontSize: 11, fontWeight: '600' },
  foodMacroDot: { fontSize: 11, color: colors.faint },
  deleteButton: { padding: 4 },
  deleteText: { color: colors.faint, fontSize: 14 },

  // Add food
  addFoodButton: { marginTop: 10, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center' },
  addFoodText: { color: colors.subtle, fontSize: 13 },
});