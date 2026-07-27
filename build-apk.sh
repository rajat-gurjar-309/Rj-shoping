#!/bin/bash
# ==============================================================================
# RJ Shopping - Standalone Android APK Builder Script
# ==============================================================================
# This script compiles the React/Vite web application and packages it as an Android APK 
# using Ionic Capacitor.
# ==============================================================================

# Exit immediately if a command exits with a non-zero status
set -e

# Bold and colors for display
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting RJ Shopping APK build process...${NC}"

# 1. Build Web Assets
echo "📦 Step 1: Building React/Vite production build..."
npm run build

# 2. Add/Install Capacitor dependencies if missing
echo "🔌 Step 2: Ensuring Capacitor dependencies are installed..."
if ! npm list @capacitor/core &>/dev/null; then
  npm install @capacitor/core @capacitor/cli @capacitor/android --save-dev
fi

# 3. Add Android platform if not initialized
if [ ! -d "android" ]; then
  echo "🤖 Step 3: Initializing Capacitor Android platform..."
  npx cap add android
else
  echo "🤖 Step 3: Syncing web assets with Android project..."
  npx cap sync android
fi

# 4. Compile APK with Gradle
echo "🏗️ Step 4: Compiling Android app using Gradle..."
cd android
chmod +x gradlew
./gradlew assembleDebug

echo -e "\n${GREEN}==============================================================================${NC}"
echo -e "${GREEN}🎉 APK Build Successful!${NC}"
echo -e "📍 Your debug APK is saved at: ${GREEN}android/app/build/outputs/apk/debug/app-debug.apk${NC}"
echo -e "==============================================================================${NC}"
