import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnimatedFill } from '../../components/animated-fill';
import { Icon } from '../../components/icon';
import { localDate } from '../../lib/date';
import { locale, t, useLanguage } from '../../lib/i18n';
import { supabase } from '../../lib/supabase';
import { Colors, useStyles } from '../../lib/theme';
import { useProfile } from '../../lib/useProfile';
import { Day, lastSevenDays, weekAverage } from '../../lib/week';

export default function NutritionWeekScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();
  const { profile } = useProfile();
  const target = profile?.daily_calories || 2000;
  const [days, setDays] = useState<Day[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const from = new Date();
        from.setDate(from.getDate() - 6);
        const { data } = await supabase
          .from('nutrition_logs')
          .select('date, calories, protein')
          .eq('user_id', user.id)
          .gte('date', localDate(from));
        setDays(lastSevenDays(data ?? []));
      };
      load();
    }, []),
  );

  const average = days ? weekAverage(days) : null;
  const scale = Math.max(target, ...(days ?? []).map((day) => day.calories));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
          <Icon name="close" color={styles.title.color} />
        </Pressable>
        <Text style={styles.title}>{t('Last 7 days')}</Text>
      </View>

      {days && (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            {average ? (
              <>
                <Text style={styles.big}>{average.calories} kcal</Text>
                <Text style={styles.sub}>
                  {t('average per day')} · {average.protein} g {t('protein')}
                </Text>
                <Text style={styles.sub}>{t('Based on {count} logged days, today not included', { count: average.days })}</Text>
              </>
            ) : (
              <Text style={styles.sub}>{t('Log food for a day to see your average.')}</Text>
            )}
          </View>

          <View style={styles.card}>
            {days.map((day) => (
              <View key={day.date} style={styles.day}>
                <View style={styles.dayTop}>
                  <Text style={styles.dayName}>
                    {new Date(`${day.date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}
                  </Text>
                  <Text style={styles.dayValue}>{day.logged ? `${day.calories} kcal · ${day.protein} g` : '-'}</Text>
                </View>
                <View style={styles.track}>
                  <AnimatedFill
                    percent={(day.calories / scale) * 100}
                    style={[styles.fill, { backgroundColor: day.calories > target ? '#F59E0B' : '#22C55E' }]}
                  />
                </View>
              </View>
            ))}
            <Text style={styles.sub}>{t('Goal: {count} kcal. Orange means over your goal.', { count: target })}</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 60, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  title: { color: colors.text, fontSize: 22, fontWeight: 'bold' },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  big: { color: colors.text, fontSize: 28, fontWeight: 'bold' },
  sub: { color: colors.subtle, fontSize: 13, marginTop: 4 },
  day: { marginBottom: 12 },
  dayTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dayName: { color: colors.text, fontSize: 14 },
  dayValue: { color: colors.muted, fontSize: 13 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
