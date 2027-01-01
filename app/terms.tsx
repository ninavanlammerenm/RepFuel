import { LegalScreen } from '../components/legal-screen';

const SECTIONS = [
  {
    title: "About RepFuel",
    text: "RepFuel helps you keep track of workouts, nutrition and progress. By creating an account you agree to these terms.",
  },
  {
    title: "Not medical advice",
    text: "Calorie and macro targets are estimates based on general formulas. RepFuel is not a medical device and does not replace a doctor or dietitian. Talk to one first if you are pregnant, have a health condition, or are unsure whether training or a diet is safe for you. Stop training if you feel pain or become unwell.",
  },
  {
    title: "Your account",
    text: "You must be at least 16. Give a real email address, keep your password to yourself and let us know if someone else is using your account.",
  },
  {
    title: "Fair use",
    text: "Do not misuse the app, try to access other people's data, copy the database in bulk or add false or offensive products. We may block an account that does.",
  },
  {
    title: "Products and information",
    text: "Nutrition values can be wrong or outdated. Check the label, especially for allergies. Products you add can be shared with other users after they have been checked, without your name.",
  },
  {
    title: "Availability and liability",
    text: "The app is free and provided as it is. It may sometimes be unavailable or contain mistakes. As far as the law allows, we are not liable for damage from using the app. This does not limit your rights as a consumer or liability for intent or gross negligence.",
  },
  {
    title: "Changes and ending",
    text: "We may change the app or these terms and will tell you about important changes. You can stop at any time by deleting your account. Dutch law applies.",
  },
];

export default function TermsScreen() {
  return <LegalScreen title="Terms of use" sections={SECTIONS} />;
}
