# RepFuel – Claude Code Context

## What is this app?

RepFuel is a fitness tracking app for Dutch/European users. It combines workout tracking, nutrition logging, and progress visualization in one place.

Built solo by Nina. Currently in active development — functional but not yet launched.

---

## Tech Stack

- **React Native + Expo** (Expo Router for file-based navigation)
- **Supabase** (auth, database, RLS policies)
- **TypeScript**
- **Testing**: Expo Go on physical device via `--tunnel` mode (no web support)

## Key Libraries

- `react-native-svg` – macro progress rings
- `react-native-reanimated` – bottom sheet (configured in `babel.config.js`)
- `@expo/vector-icons/Ionicons` – tab icons
- `Animated` API – set animations in workout screen

---

## Project Structure

```
app/
  _layout.tsx          # Root layout, slide_from_right navigation globally
  (tabs)/
    _layout.tsx        # Tab layout, fade animation between tabs
    index.tsx          # Home / dashboard
    workouts.tsx       # Workout tab (routines list + personal records — PR section to move to profile)
    nutrition.tsx      # Nutrition tab
    profile.tsx        # Profile tab
  workout/
    active.tsx         # Active workout screen
  nutrition/
    add-food.tsx       # Add food screen (Eetmeter-style UX)
    food-detail.tsx    # Food detail / serving size screen
  onboarding/          # Full onboarding flow

lib/
  supabase.ts          # Supabase client — MUST live here, not inside app/

components/            # Shared components
```

---

## Color Palette

| Token | Value |
|---|---|
| Background | `#111827` |
| Card | `#1F2937` |
| Primary green | `#22C55E` |
| Secondary gray | `#374151` |
| Text white | `#FFFFFF` |
| Text muted | `#9CA3AF` |
| Text faint | `#6B7280` |

---

## Supabase Database

Key tables:
- `profiles` – user data (gender, age, height, weight, activity, goal, body fat %)
- `exercises` – 100+ exercises
- `routines` + `routine_exercises` – saved workout routines
- `workout_sessions` + `workout_sets` – logged workout data
- `foods` – ~2,500+ Dutch/European food products (16 CSV files, branded: AH, Jumbo, Lidl, Barebells, Alpro, etc.)
- `food_logs` – daily food logging with meal type and date

RLS is enabled. All policies use `auth.uid() = user_id`.

---

## What's Already Built

- ✅ Auth + full onboarding (BMR calculation: Mifflin-St Jeor and Katch-McArdle)
- ✅ Workout tracking: routines, active workout, rest timer, exercise library, custom exercises
- ✅ Nutrition tracking: macro rings (SVG), calorie card, water tracker, food search, add-food flow
- ✅ Custom foods table with Dutch/European products
- ✅ Navigation with Expo Router

---

## What's Next (To Do)

1. Move Personal Records section from `workouts.tsx` → `profile.tsx`
2. Barcode scanner using Open Food Facts API, cache results in `foods` table
3. Progress charts / workout history visualization
4. Custom SMTP (Resend.com) for email confirmation before launch

---

## Important Rules / Gotchas

- **`supabase.ts` must be in `lib/`, NOT in `app/`** — Expo Router treats everything in `app/` as a route
- **No `LayoutAnimation` near modals on iOS** — crashes. Use per-item `Animated.Value` fade-ins instead
- **No stacked `Modal` components** — unreliable on iOS. Use bottom sheets or navigate to a new screen
- **`useLocalSearchParams()` can return an array** — always guard with `Array.isArray()` when expecting a string
- **RLS failures are silent on insert** — if data isn't saving, check RLS policies in Supabase SQL Editor
- **Use `Pressable` instead of `TouchableOpacity` inside modals**
- **Use `ScrollView` + `.map()` instead of `FlatList` inside modals**
- **Use `useFocusEffect`** to refresh data when navigating back to a screen
- Open Food Facts API was too slow for this use case — use the custom `foods` table instead
- USDA API is too US-centric — not used

---

## Running the App

```bash
npx expo start --tunnel
```

Open in Expo Go on a physical device. Web is not supported (AsyncStorage / Supabase don't work on web).