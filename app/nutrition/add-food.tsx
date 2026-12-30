import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { t, useLanguage } from '../../lib/i18n';
import { Icon } from '../../components/icon';
import { Colors, useColors, useStyles } from '../../lib/theme';
import { localDate } from '../../lib/date';
import { searchWords, wordFilter } from '../../lib/food-search';
import { FrequentFood, frequentFoods } from '../../lib/frequent';

type FoodResult = {
  id: string;
  name: string;
  name_en?: string | null;
  brand: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  added_by?: string | null;
};

export default function AddFoodScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  const language = useLanguage();
  const displayName = (item: FoodResult) => (language === 'en' && item.name_en) || item.name;
  const router = useRouter();
  const params = useLocalSearchParams();
  const mealType = Array.isArray(params.meal) ? params.meal[0] : params.meal as string;

  const [search, setSearch] = useState('');
  const [results, setResults] = useState<FoodResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(0);
  const [frequent, setFrequent] = useState<FrequentFood[]>([]);
  const [adding, setAdding] = useState<string | null>(null);
  const [added, setAdded] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from('nutrition_logs')
          .select('food_name, calories, protein, carbs, fat')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(300);
        if (data) setFrequent(frequentFoods(data));
      };
      load();
    }, [])
  );

  // Logt dezelfde portie als de vorige keer, zonder het scherm te verlaten.
  const quickAdd = async (item: FrequentFood) => {
    if (adding) return;
    setAdding(item.name);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from('nutrition_logs').insert({
        user_id: user.id,
        date: localDate(),
        meal_type: mealType || 'Breakfast',
        food_name: item.name,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
      });
      if (error) Alert.alert(t('Something went wrong, try again.'));
      else setAdded((list) => [...list, item.name]);
    }

    setAdding(null);
  };

  const searchFood = (text: string) => {
    setSearch(text);
    if (timer.current) clearTimeout(timer.current);
    // Alleen het antwoord op de laatste zoekopdracht telt.
    const id = ++latest.current;

    const words = searchWords(text);
    if (words.length === 0) {
      setResults([]);
      setSearched(false);
      setSearching(false);
      return;
    }

    setSearched(true);
    setSearching(true);
    timer.current = setTimeout(() => runSearch(words, id), 250);
  };

  const runSearch = async (words: string[], id: number) => {
    // Basisproducten (met Engelse naam) staan bovenaan.
    let query = supabase.from('foods').select('*');
    for (const word of words) query = query.or(wordFilter(word));
    const { data, error } = await query
      .order('name_en', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })
      .limit(50);
    if (id !== latest.current) return;

    if (!error && data) {
      // Precies wat je typte eerst, dan wat ermee begint.
      const wanted = words.join(' ');
      const score = (item: FoodResult) => {
        const shown = displayName(item).toLowerCase();
        return shown === wanted ? 0 : shown.startsWith(wanted) ? 1 : 2;
      };
      setResults([...data].sort((a, b) => score(a) - score(b) || displayName(a).localeCompare(displayName(b))));
    } else {
      setResults([]);
    }
    setSearching(false);
  };

  const openDetail = (item: FoodResult) => {
    router.push({
      pathname: '/nutrition/food-detail' as any,
      params: {
        meal: mealType,
        name: displayName(item),
        brand: item.brand || '',
        calories: String(item.calories),
        protein: String(item.protein),
        carbs: String(item.carbs),
        fat: String(item.fat),
        imageUrl: '',
      },
    });
  };

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="close" color={colors.text} />
        </TouchableOpacity>
        <TextInput
          style={styles.searchInput}
          placeholder={t('Search food...')}
          placeholderTextColor={colors.faint}
          value={search}
          onChangeText={searchFood}
          returnKeyType="search"
          autoFocus
        />
        <TouchableOpacity
          style={styles.barcodeButton}
          onPress={() => router.push({
            pathname: '/nutrition/barcode-scanner' as any,
            params: { meal: mealType },
          })}
        >
          <Ionicons name="barcode-outline" size={24} color="#22C55E" />
        </TouchableOpacity>
      </View>

      <Text style={styles.mealLabel}>{t('Adding to:')}{' '}{mealType ? t(mealType) : null}</Text>

      {/* Lege staat */}
      {!searched && frequent.length === 0 && (
        <View style={styles.emptyWrapper}>
          <Text style={styles.emptySubText}>{t('Start typing to search...')}</Text>
          <TouchableOpacity
            style={styles.manualButton}
            onPress={() => router.push({
              pathname: '/nutrition/food-detail' as any,
              params: { meal: mealType, manual: '1' },
            })}
          >
            <Text style={styles.manualButtonText}>{t('+ Add manually')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {searching && results.length === 0 && <ActivityIndicator color="#22C55E" style={{ marginTop: 32 }} />}

      {/* Geen resultaten */}
      {searched && !searching && results.length === 0 && (
        <View style={styles.emptyWrapper}>
          <Text style={styles.emptyText}>{t('No results found')}</Text>
          <Text style={styles.emptySubText}>{t('Try a different search term')}</Text>
          <TouchableOpacity
            style={styles.manualButton}
            onPress={() => router.push({
              pathname: '/nutrition/food-detail' as any,
              params: { meal: mealType, manual: '1' },
            })}
          >
            <Text style={styles.manualButtonText}>{t('+ Add manually')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Resultaten */}
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Snel toevoegen */}
        {!searched && frequent.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>{t('Often eaten')}</Text>
            <Text style={styles.sectionHint}>{t('Tap + to add the same portion as last time')}</Text>
            {frequent.map((item) => {
              const times = added.filter((name) => name === item.name).length;
              return (
                <Pressable
                  key={item.name}
                  style={({ pressed }) => [styles.resultRow, pressed && styles.resultRowPressed]}
                  onPress={() => quickAdd(item)}
                  disabled={adding !== null}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('Add')} ${item.name}`}
                >
                  <View style={styles.resultInfo}>
                    <Text style={styles.resultName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.resultMeta}>
                      <Text style={styles.resultCalories}>{item.calories} kcal</Text>
                      {times > 0 ? (
                        <Text style={styles.resultPer}> · {t('Added')}{times > 1 ? ` ${times}x` : ''}</Text>
                      ) : null}
                    </Text>
                  </View>
                  <Ionicons name={times > 0 ? 'checkmark-circle' : 'add-circle-outline'} size={30} color="#22C55E" />
                </Pressable>
              );
            })}
            <TouchableOpacity
              style={styles.manualButtonBottom}
              onPress={() => router.push({
                pathname: '/nutrition/food-detail' as any,
                params: { meal: mealType, manual: '1' },
              })}
            >
              <Text style={styles.manualButtonText}>{t('+ Add manually')}</Text>
            </TouchableOpacity>
          </>
        )}

        {results.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [styles.resultRow, pressed && styles.resultRowPressed]}
            onPress={() => openDetail(item)}
          >
            <View style={styles.foodLetterBadge}>
              <Text style={styles.foodLetterText}>
                {displayName(item).charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.resultInfo}>
              <Text style={styles.resultName} numberOfLines={1}>{displayName(item)}</Text>
              {item.brand ? (
                <Text style={styles.resultBrand} numberOfLines={1}>{item.brand}</Text>
              ) : null}
              <Text style={styles.resultMeta}>
                <Text style={styles.resultCalories}>{item.calories} kcal</Text>
                <Text style={styles.resultDot}> · </Text>
                <Text style={styles.resultPer}>{t('per 100g')}</Text>
                {item.added_by ? <Text style={styles.resultPer}> · {t('Added by you')}</Text> : null}
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}

        {results.length > 0 && (
          <TouchableOpacity
            style={styles.manualButtonBottom}
            onPress={() => router.push({
              pathname: '/nutrition/food-detail' as any,
              params: { meal: mealType, manual: '1' },
            })}
          >
            <Text style={styles.manualButtonText}>{t('+ Add manually')}</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  closeText: { color: colors.text, fontSize: 20, fontWeight: 'bold', width: 28 },
  searchInput: { flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 12, color: colors.text, fontSize: 15, borderWidth: 1, borderColor: colors.border },
  mealLabel: { color: colors.subtle, fontSize: 12, textAlign: 'center', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  emptyWrapper: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { color: colors.text, fontSize: 16, fontWeight: 'bold' },
  emptySubText: { color: colors.subtle, fontSize: 14 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: 'bold', paddingHorizontal: 16 },
  sectionHint: { color: colors.subtle, fontSize: 12, paddingHorizontal: 16, marginTop: 2, marginBottom: 4 },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.card, gap: 12 },
  resultRowPressed: { backgroundColor: colors.card },
  foodLetterBadge: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#22C55E22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#22C55E44' },
  foodLetterText: { color: colors.greenText, fontSize: 18, fontWeight: 'bold' },
  resultInfo: { flex: 1 },
  resultName: { color: colors.text, fontSize: 15, fontWeight: '600', marginBottom: 2 },
  resultBrand: { color: colors.subtle, fontSize: 12, marginBottom: 2 },
  resultMeta: { fontSize: 13 },
  resultCalories: { color: colors.greenText, fontWeight: 'bold' },
  resultDot: { color: colors.faint },
  resultPer: { color: colors.faint },
  arrow: { color: colors.faint, fontSize: 22 },
  barcodeButton: { width: 44, height: 44, backgroundColor: colors.card, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  manualButton: { backgroundColor: colors.card, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, borderWidth: 1, borderColor: '#22C55E' },
  manualButtonBottom: { margin: 16, backgroundColor: colors.card, borderRadius: 12, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  manualButtonText: { color: colors.greenText, fontWeight: 'bold', fontSize: 14 },
});