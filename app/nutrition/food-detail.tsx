import { toNumber } from '../../lib/number';
import { localDate } from '../../lib/date';
import { supabase } from '@/lib/supabase';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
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

const MEAL_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export default function FoodDetailScreen() {
  const styles = useStyles(makeStyles);
  const colors = useColors();
  useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();

  const isManual = params.manual === '1';
  const name = Array.isArray(params.name) ? params.name[0] : params.name as string || '';
  const brand = Array.isArray(params.brand) ? params.brand[0] : params.brand as string || '';
  const imageUrl = Array.isArray(params.imageUrl) ? params.imageUrl[0] : params.imageUrl as string || '';
  const baseMeal = Array.isArray(params.meal) ? params.meal[0] : params.meal as string || 'Breakfast';

  const baseCalories = parseFloat(Array.isArray(params.calories) ? params.calories[0] : params.calories as string || '0');
  const baseProtein = parseFloat(Array.isArray(params.protein) ? params.protein[0] : params.protein as string || '0');
  const baseCarbs = parseFloat(Array.isArray(params.carbs) ? params.carbs[0] : params.carbs as string || '0');
  const baseFat = parseFloat(Array.isArray(params.fat) ? params.fat[0] : params.fat as string || '0');

  const [amount, setAmount] = useState('100');
  const [selectedMeal, setSelectedMeal] = useState(baseMeal);
  const [showMealPicker, setShowMealPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  // Handmatig invoer
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFat, setManualFat] = useState('');

  const factor = toNumber(amount) / 100;
  const calcCalories = Math.round(baseCalories * factor);
  const calcProtein = Math.round(baseProtein * factor * 10) / 10;
  const calcCarbs = Math.round(baseCarbs * factor * 10) / 10;
  const calcFat = Math.round(baseFat * factor * 10) / 10;

  // Live berekening voor manual
  const manualFactor = (toNumber(amount) || 100) / 100;
  const manualCalcCalories = Math.round((toNumber(manualCalories)) * manualFactor);
  const manualCalcProtein = Math.round((toNumber(manualProtein)) * manualFactor * 10) / 10;
  const manualCalcCarbs = Math.round((toNumber(manualCarbs)) * manualFactor * 10) / 10;
  const manualCalcFat = Math.round((toNumber(manualFat)) * manualFactor * 10) / 10;

  const save = async () => {
    if (isManual && !manualName.trim()) {
      Alert.alert(t('Fill in a food name first!'));
      return;
    }

    // Vangt typfouten af: per 100 g kan er niet meer dan 100 g voeding of 900 kcal in zitten.
    if (isManual) {
      const values = [manualCalories, manualProtein, manualCarbs, manualFat].map(toNumber);
      const [kcal, ...macros] = values;
      if (values.some((value) => value < 0) || kcal > 900 || macros.reduce((a, b) => a + b, 0) > 100) {
        Alert.alert(t('Check these values'), t('Per 100 g this cannot be right. Did you make a typo?'));
        return;
      }
    }

    setSaving(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    // Handmatige producten komen in foods, alleen zichtbaar voor deze gebruiker
    if (isManual && manualName.trim()) {
      const { error: foodError } = await supabase.from('foods').insert({
        name: manualName.trim(),
        calories: Math.round(toNumber(manualCalories)),
        protein: toNumber(manualProtein),
        carbs: toNumber(manualCarbs),
        fat: toNumber(manualFat),
        added_by: user.id,
      });
      if (foodError) Alert.alert(t('Saved to your diary, but not to your product list.'));
    }

    // Sla altijd op in nutrition_logs (dagboek)
    const { error } = await supabase.from('nutrition_logs').insert({
      user_id: user.id,
      date: localDate(),
      meal_type: selectedMeal,
      food_name: isManual ? manualName : name,
      calories: isManual ? manualCalcCalories : calcCalories,
      protein: isManual ? manualCalcProtein : calcProtein,
      carbs: isManual ? manualCalcCarbs : calcCarbs,
      fat: isManual ? manualCalcFat : calcFat,
    });

    if (error) {
      Alert.alert(t('Something went wrong, try again.'));
      setSaving(false);
      return;
    }

    setSaving(false);
    router.back();
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>‹</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>

        {isManual ? (
          <View style={styles.manualContainer}>
            <Text style={styles.manualTitle}>{t('Add manually')}</Text>
            <Text style={styles.manualSubtitle}>{t('Fill in values per 100g')}</Text>

            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>{t('Food name')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('e.g. Chicken breast')}
                placeholderTextColor={colors.faint}
                value={manualName}
                onChangeText={setManualName}
              />
            </View>

            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>{t('Calories per 100g (kcal)')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('0')}
                placeholderTextColor={colors.faint}
                keyboardType="numeric"
                value={manualCalories}
                onChangeText={setManualCalories}
              />
            </View>

            <View style={styles.macroRow}>
              <View style={[styles.inputCard, { flex: 1 }]}>
                <Text style={styles.inputLabel}>{t('Protein (g)')}</Text>
                <TextInput style={styles.input} placeholder={t('0')} placeholderTextColor={colors.faint} keyboardType="numeric" value={manualProtein} onChangeText={setManualProtein} />
              </View>
              <View style={[styles.inputCard, { flex: 1 }]}>
                <Text style={styles.inputLabel}>{t('Carbs (g)')}</Text>
                <TextInput style={styles.input} placeholder={t('0')} placeholderTextColor={colors.faint} keyboardType="numeric" value={manualCarbs} onChangeText={setManualCarbs} />
              </View>
              <View style={[styles.inputCard, { flex: 1 }]}>
                <Text style={styles.inputLabel}>{t('Fat (g)')}</Text>
                <TextInput style={styles.input} placeholder={t('0')} placeholderTextColor={colors.faint} keyboardType="numeric" value={manualFat} onChangeText={setManualFat} />
              </View>
            </View>

            {/* Hoeveelheid */}
            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>{t('Amount (gram)')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('100')}
                placeholderTextColor={colors.faint}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>

            {(toNumber(manualCalories) > 900 || toNumber(manualProtein) + toNumber(manualCarbs) + toNumber(manualFat) > 100) && (
              <Text style={styles.warning}>{t('Per 100 g this cannot be right. Did you make a typo?')}</Text>
            )}

            {/* Live berekening */}
            {manualCalories ? (
              <View style={styles.macrosCard}>
                <View style={styles.macroItem}>
                  <Text style={[styles.macroNumber, { color: colors.greenText }]}>{manualCalcCalories}</Text>
                  <Text style={styles.macroLabel}>{t('Calories')}</Text>
                </View>
                <View style={styles.macroDivider} />
                <View style={styles.macroItem}>
                  <Text style={[styles.macroNumber, { color: colors.violet }]}>{manualCalcCarbs}</Text>
                  <Text style={styles.macroLabel}>{t('Carbs (g)')}</Text>
                </View>
                <View style={styles.macroDivider} />
                <View style={styles.macroItem}>
                  <Text style={[styles.macroNumber, { color: colors.mint }]}>{manualCalcProtein}</Text>
                  <Text style={styles.macroLabel}>{t('Protein (g)')}</Text>
                </View>
                <View style={styles.macroDivider} />
                <View style={styles.macroItem}>
                  <Text style={[styles.macroNumber, { color: colors.amber }]}>{manualCalcFat}</Text>
                  <Text style={styles.macroLabel}>{t('Fat (g)')}</Text>
                </View>
              </View>
            ) : null}

          </View>

        ) : (
          <>
            {/* Foto */}
            <View style={styles.imageContainer}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="contain" />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>?</Text>
                </View>
              )}
            </View>

            {/* Naam */}
            <Text style={styles.productName}>{name}</Text>
            {brand ? <Text style={styles.productBrand}>{brand}</Text> : null}

            {/* Macro's groot */}
            <View style={styles.macrosCard}>
              <View style={styles.macroItem}>
                <Text style={[styles.macroNumber, { color: colors.greenText }]}>{calcCalories}</Text>
                <Text style={styles.macroLabel}>{t('Calories')}</Text>
              </View>
              <View style={styles.macroDivider} />
              <View style={styles.macroItem}>
                <Text style={[styles.macroNumber, { color: colors.violet }]}>{calcCarbs}</Text>
                <Text style={styles.macroLabel}>{t('Carbs (g)')}</Text>
              </View>
              <View style={styles.macroDivider} />
              <View style={styles.macroItem}>
                <Text style={[styles.macroNumber, { color: colors.mint }]}>{calcProtein}</Text>
                <Text style={styles.macroLabel}>{t('Protein (g)')}</Text>
              </View>
              <View style={styles.macroDivider} />
              <View style={styles.macroItem}>
                <Text style={[styles.macroNumber, { color: colors.amber }]}>{calcFat}</Text>
                <Text style={styles.macroLabel}>{t('Fat (g)')}</Text>
              </View>
            </View>

            {/* Hoeveelheid */}
            <View style={styles.amountRow}>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
              />
              <View style={styles.unitBox}>
                <Text style={styles.unitText}>gram</Text>
              </View>
            </View>
          </>
        )}

        {/* Maaltijd kiezen */}
        <TouchableOpacity
          style={styles.mealSelector}
          onPress={() => setShowMealPicker(!showMealPicker)}
        >
          <Text style={styles.mealSelectorText}>{t(selectedMeal)}</Text>
          <Text style={styles.dropdownArrow}>▼</Text>
        </TouchableOpacity>

        {showMealPicker && (
          <View style={styles.mealPicker}>
            {MEAL_OPTIONS.map((meal) => (
              <TouchableOpacity
                key={meal}
                style={styles.mealOption}
                onPress={() => { setSelectedMeal(meal); setShowMealPicker(false); }}
              >
                <Text style={styles.mealOptionText}>{t(meal)}</Text>
                {selectedMeal === meal && <Icon name="checkmark" color="#22C55E" />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Toevoegen knop */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.addButton} onPress={save} disabled={saving}>
          <Text style={styles.addButtonText}>{saving ? t('Saving...') : t('Add to diary')}</Text>
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backButton: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 8 },
  backText: { color: colors.text, fontSize: 32, fontWeight: '300' },
  imageContainer: { alignItems: 'center', marginBottom: 16 },
  productImage: { width: 160, height: 160, borderRadius: 16 },
  imagePlaceholder: { width: 160, height: 160, borderRadius: 16, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  imagePlaceholderText: { color: colors.faint, fontSize: 48 },
  productName: { fontSize: 24, fontWeight: 'bold', color: colors.text, textAlign: 'center', paddingHorizontal: 20, marginBottom: 4 },
  productBrand: { fontSize: 14, color: colors.subtle, textAlign: 'center', marginBottom: 20 },
  macrosCard: { flexDirection: 'row', backgroundColor: colors.card, marginHorizontal: 20, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  macroItem: { flex: 1, alignItems: 'center' },
  macroNumber: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  macroLabel: { fontSize: 11, color: colors.subtle, textAlign: 'center' },
  macroDivider: { width: 1, backgroundColor: colors.border, marginVertical: 4 },
  amountRow: { flexDirection: 'row', marginHorizontal: 20, gap: 10, marginBottom: 12 },
  amountInput: { width: 80, backgroundColor: colors.card, borderRadius: 12, padding: 14, color: colors.text, fontSize: 18, fontWeight: 'bold', textAlign: 'center', borderWidth: 1, borderColor: colors.border },
  unitBox: { flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 14, justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  unitText: { color: colors.text, fontSize: 15 },
  mealSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.card, marginHorizontal: 20, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 4 },
  mealSelectorText: { color: colors.text, fontSize: 15 },
  dropdownArrow: { color: colors.subtle, fontSize: 12 },
  mealPicker: { backgroundColor: colors.card, marginHorizontal: 20, borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', marginBottom: 12 },
  mealOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  mealOptionText: { color: colors.text, fontSize: 15 },
  mealCheck: { color: colors.greenText, fontSize: 16, fontWeight: 'bold' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 36, backgroundColor: colors.background },
  addButton: { backgroundColor: '#22C55E', borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  manualContainer: { padding: 20 },
  manualTitle: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginBottom: 6 },
  manualSubtitle: { color: colors.subtle, fontSize: 13, marginBottom: 20 },
  inputCard: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  inputLabel: { color: colors.subtle, fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 6, textTransform: 'uppercase' },
  input: { color: colors.text, fontSize: 17, fontWeight: 'bold' },
  macroRow: { flexDirection: 'row', gap: 8 },
  warning: { color: colors.redText, fontSize: 13, marginBottom: 10 },
});