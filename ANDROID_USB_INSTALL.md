# SP125 TFT Link — Android App & USB Install Guide

This project is packaged with **Capacitor Android** (`android/` folder, package ID `com.sp125.tftlink`).

## Option 1: Easiest — Download APK from GitHub Actions (No Android Studio Needed)
1. Push this project to GitHub using the **GitHub** button in AI Studio.
2. Open your repo on GitHub → **Actions** tab → **Build Android APK**.
3. Wait ~2–3 minutes for the build to finish, then download **`sp125-tft-link-debug-apk`** (`app-debug.apk`).
4. Copy `app-debug.apk` to your phone via **USB cable** (File Transfer mode) and tap it on your phone to install (allow "Install unknown apps" if prompted).
   - Or install directly via USB command line:
     ```bash
     adb install -r app-debug.apk
     ```

## Option 2: Build & Run Directly via USB in Android Studio
1. Install **Android Studio** on your computer.
2. On your Android phone:
   - Go to **Settings → About phone → tap "Build number" 7 times** to enable **Developer options**.
   - Go to **Settings → Developer options → enable "USB debugging"**.
3. Connect your phone to your computer with a USB cable and tap **Allow** on the USB debugging popup.
4. In the project folder, run:
   ```bash
   npm install --legacy-peer-deps
   npm run android:sync
   npm run android:open
   ```
5. In Android Studio, wait for Gradle sync to finish, select your connected phone at the top, and click the green **Run (▶)** button.
   - To export a standalone APK instead: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - The APK is saved at: `android/app/build/outputs/apk/debug/app-debug.apk`.
