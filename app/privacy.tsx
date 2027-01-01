import { LegalScreen } from '../components/legal-screen';

const SECTIONS = [
  {
    title: "Who is responsible",
    text: "RepFuel is responsible for your data. You can reach us at repfuel.help@gmail.com.",
  },
  {
    title: "What we store",
    text: "Your account: email address and name. Your password is stored only in encrypted (hashed) form.\n\nYour profile: gender, date of birth, height, weight, body fat percentage (optional), activity level and goal.\n\nWhat you log: workouts, routines, your own exercises, food diary entries, weight entries and products you add. A product you add is visible only to you until it has been checked. After approval it is shared with all users, without your name or account, and stays when you delete your account.",
  },
  {
    title: "Why we store it",
    text: "Only to make the app work: to calculate your daily targets and to show your workouts, nutrition and records. There are no ads or tracking tools in RepFuel, and we do not sell your data.",
  },
  {
    title: "Legal basis",
    text: "We process your account and what you log because that is needed to provide the app. Weight, body fat and nutrition can say something about your health, so we only process them with your explicit permission, which you give when you create your account. You can withdraw it by deleting your account.",
  },
  {
    title: "Where it is stored",
    text: "Your data is stored with Supabase, our database provider, on servers in the EU (Ireland). Your login is also remembered on your device.",
  },
  {
    title: "Camera and barcodes",
    text: "The camera is only used to scan barcodes. No photos are saved. When a product is not yet known, the barcode is sent to Open Food Facts to look up the product.",
  },
  {
    title: "Who else receives data",
    text: "Supabase stores the data for us. Open Food Facts receives a barcode, and with it your IP address, when you scan a product we do not know yet. Nobody else receives your data.",
  },
  {
    title: "How long we keep it",
    text: "We keep your data as long as you have an account. Water, language and theme are stored only on your device and disappear when you remove the app.",
  },
  {
    title: "Age",
    text: "RepFuel is for people aged 16 and older.",
  },
  {
    title: "Product data",
    text: "Part of the product list comes from Open Food Facts (openfoodfacts.org), available under the Open Database License (ODbL). It is filled in by volunteers, so check the label if in doubt.",
  },
  {
    title: "Deleting your data",
    text: "You can delete your account at any time via Profile > Delete account. This removes your account and your data from our database.",
  },
  {
    title: "Your rights",
    text: "You can download your data via Profile > Export my data. You can ask to see or correct your data, or object to its use. You can also file a complaint with the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).",
  },
];

export default function PrivacyScreen() {
  return <LegalScreen title="Privacy" sections={SECTIONS} />;
}
