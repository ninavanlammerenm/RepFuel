import { supabase } from '@/lib/supabase';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { t, useLanguage } from '../../lib/i18n';
import { Icon } from '../../components/icon';

export default function BarcodeScannerScreen() {
  useLanguage();
  const router = useRouter();
  const params = useLocalSearchParams();
  const mealType = Array.isArray(params.meal) ? params.meal[0] : params.meal as string;

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigateToDetail = (food: {
    name: string; brand: string; calories: number;
    protein: number; carbs: number; fat: number; imageUrl: string;
  }) => {
    router.replace({
      pathname: '/nutrition/food-detail' as any,
      params: {
        meal: mealType,
        name: food.name,
        brand: food.brand,
        calories: String(food.calories),
        protein: String(food.protein),
        carbs: String(food.carbs),
        fat: String(food.fat),
        imageUrl: food.imageUrl,
      },
    });
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    setLoading(true);

    // Alleen echte streepjescodes, geen andere tekst uit bijvoorbeeld een QR-code.
    if (!/^\d{8,14}$/.test(data)) {
      Alert.alert(t('Product not found'), t('Try another product or add it manually.'), [
        { text: t('OK'), onPress: () => setScanned(false) },
      ]);
      setLoading(false);
      return;
    }

    try {
      // Check local cache first (fast path)
      const { data: cached } = await supabase
        .from('foods')
        .select('*')
        .eq('barcode', data)
        .maybeSingle();

      if (cached) {
        navigateToDetail({
          name: cached.name,
          brand: cached.brand || '',
          calories: cached.calories,
          protein: cached.protein,
          carbs: cached.carbs,
          fat: cached.fat,
          imageUrl: cached.image_url || '',
        });
        return;
      }

      // Not cached — fetch from Open Food Facts
      const response = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${data}?fields=product_name,product_name_nl,product_name_en,brands,nutriments,image_front_url`
      );
      const json = await response.json();

      if (json.status !== 1 || !json.product) {
        Alert.alert(t('Product not found'), t('Try another product or add it manually.'), [
          { text: t('OK'), onPress: () => setScanned(false) }
        ]);
        setLoading(false);
        return;
      }

      const p = json.product;
      const nutriments = p.nutriments || {};

      // Prefer Dutch name for NL app
      const name = p.product_name_nl || p.product_name || p.product_name_en || 'Unknown product';
      const brand = p.brands || '';
      const calories = Math.round(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || 0);
      const protein = Number(nutriments.proteins_100g || 0);
      const carbs = Number(nutriments.carbohydrates_100g || 0);
      const fat = Number(nutriments.fat_100g || 0);
      const imageUrl = p.image_front_url || '';

      // Cache in foods table (fire and forget — don't block navigation)
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        supabase.from('foods').insert({
          name,
          brand,
          calories,
          protein,
          carbs,
          fat,
          barcode: data,
          image_url: imageUrl,
          added_by: user.id,
        }).then(() => {});
      }

      navigateToDetail({ name, brand, calories, protein, carbs, fat, imageUrl });

    } catch {
      Alert.alert(t('Something went wrong'), t('Check your internet connection.'), [
        { text: t('OK'), onPress: () => setScanned(false) }
      ]);
      setLoading(false);
    }
  };

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>{t('RepFuel needs access to your camera')}</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>{t('Allow camera access')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>{t('Back')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={handleBarCodeScanned}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Icon name="close" color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.scanArea}>
          <View style={styles.scanFrame} />
          {loading ? (
            <ActivityIndicator color="#22C55E" size="large" style={{ marginTop: 24 }} />
          ) : (
            <Text style={styles.scanHint}>
              {scanned ? t('Product found! Loading...') : t('Point the camera at a barcode')}
            </Text>
          )}
        </View>

        {!scanned && (
          <TouchableOpacity style={styles.manualButton} onPress={() => router.replace({
            pathname: '/nutrition/food-detail' as any,
            params: { meal: mealType, manual: '1' },
          })}>
            <Text style={styles.manualButtonText}>{t('+ Add manually')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117', justifyContent: 'center', alignItems: 'center' },
  overlay: { flex: 1, width: '100%', justifyContent: 'space-between', paddingTop: 60, paddingBottom: 48 },
  closeButton: { alignSelf: 'flex-start', marginLeft: 20, backgroundColor: '#00000088', borderRadius: 20, padding: 10 },
  closeText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  scanArea: { alignItems: 'center' },
  scanFrame: { width: 260, height: 160, borderRadius: 16, borderWidth: 3, borderColor: '#22C55E', backgroundColor: '#00000022' },
  scanHint: { color: '#FFFFFF', fontSize: 14, marginTop: 20, textAlign: 'center', backgroundColor: '#00000088', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  manualButton: { alignSelf: 'center', backgroundColor: '#1C2333', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28, borderWidth: 1, borderColor: '#22C55E' },
  manualButtonText: { color: '#22C55E', fontWeight: 'bold', fontSize: 14 },
  permissionText: { color: '#FFFFFF', fontSize: 16, textAlign: 'center', marginBottom: 20, paddingHorizontal: 40 },
  permissionButton: { backgroundColor: '#22C55E', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28, marginBottom: 12 },
  permissionButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  backButton: { marginTop: 8 },
  backText: { color: '#6B7280', fontSize: 15 },
});
