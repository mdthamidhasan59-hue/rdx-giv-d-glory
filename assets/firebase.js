import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyAW5BrJ7TXF7WpBjesjKHxlkrVoTrD9F_M",
  authDomain: "rdx-glory.firebaseapp.com",
  projectId: "rdx-glory",
  storageBucket: "rdx-glory.firebasestorage.app",
  messagingSenderId: "616463708147",
  appId: "1:616463708147:web:0a76d65fb0eeeb50746c86",
  measurementId: "G-90KXBM3989"
};

export const app = initializeApp(firebaseConfig);

if (await isSupported()) {
  getAnalytics(app);
}
