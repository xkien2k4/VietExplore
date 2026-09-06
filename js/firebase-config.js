/**
 * VietExplore - Cấu hình kết nối Firebase & Cloud Firestore (js/firebase-config.js)
 *
 * HƯỚNG DẪN CẤU HÌNH TRỰC TIẾP VÀO SOURCE CODE:
 * 1. Mở Firebase Console: https://console.firebase.google.com/
 * 2. Vào Project Settings (Cài đặt dự án) > thẻ "General" > cuộn xuống mục "Your apps"
 * 3. Chọn Web App (hoặc tạo mới nếu chưa có) và sao chép đối tượng `firebaseConfig`
 * 4. Dán trực tiếp các giá trị của bạn vào đối tượng `firebaseConfig` dưới đây:
 */

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ==============================================================================
// 👇 ĐIỀN THÔNG TIN FIREBASE CỦA BẠN TRỰC TIẾP VÀO ĐÂY:
// ==============================================================================
export const firebaseConfig = {
  apiKey: "AIzaSyCigmZBth928jBgKEqc_BMCEn2lC95iatI",
  authDomain: "vietexplore-12345.firebaseapp.com",
  projectId: "vietexplore-12345",
  storageBucket: "vietexplore-12345.firebasestorage.app",
  messagingSenderId: "686129821972",
  appId: "1:686129821972:web:19ebfcb896915464b76a01"
};
// ==============================================================================

// Kiểm tra xem cấu hình đã được điền thông tin thật chưa
export const isPlaceholderConfig = (
  !firebaseConfig.apiKey ||
  firebaseConfig.apiKey.includes("AIzaSyCigmZBth928jBgKEqc_BMCEn2lC95iatI") ||
  firebaseConfig.projectId.includes("vietexplore-12345")
);

let appInstance = null;
let authInstance = null;
let dbInstance = null;
let storageInstance = null;

try {
  if (getApps().length === 0) {
    appInstance = initializeApp(firebaseConfig);
  } else {
    appInstance = getApps()[0];
  }
  
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
  storageInstance = getStorage(appInstance);
} catch (error) {
  console.warn("Firebase SDK init status:", error.message);
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const storage = storageInstance;

export function saveFirebaseCustomConfig(newConfig) {
  // Hàm tương thích ngược
}

export function resetFirebaseCustomConfig() {
  // Hàm tương thích ngược
}
