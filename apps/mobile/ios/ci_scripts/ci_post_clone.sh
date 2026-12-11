#!/bin/sh
# Xcode Cloud: runs after the repository is cloned, before Xcode builds the workspace.
# Installs Flutter, fetches packages, writes the Flutter build settings and installs CocoaPods,
# so Xcode Cloud can archive ios/Runner.xcworkspace like `flutter build ipa` does locally.
#
# Build settings baked into the archive:
#   - SIGN_IN_WITH_APPLE=true (the release builds show "Continue with Apple")
#   - build number = Xcode Cloud build number + 100, so it never collides with the
#     builds already uploaded by hand (1 to 7)
set -e

FLUTTER_VERSION="3.44.8"
BUILD_NUMBER_OFFSET=100

APP_DIR="$CI_PRIMARY_REPOSITORY_PATH/apps/mobile"
FLUTTER_HOME="$HOME/flutter"

# CocoaPods first: `flutter build ios --config-only` runs `pod install`.
echo "Installing CocoaPods"
HOMEBREW_NO_AUTO_UPDATE=1 brew install cocoapods

echo "Installing Flutter $FLUTTER_VERSION"
git clone https://github.com/flutter/flutter.git --depth 1 -b "$FLUTTER_VERSION" "$FLUTTER_HOME"
export PATH="$PATH:$FLUTTER_HOME/bin"
flutter --version
flutter precache --ios

cd "$APP_DIR"
flutter pub get

BUILD_NUMBER=$(( ${CI_BUILD_NUMBER:-0} + BUILD_NUMBER_OFFSET ))
echo "Writing Flutter build settings (build number $BUILD_NUMBER)"
flutter build ios --config-only --release --no-codesign \
  --build-number="$BUILD_NUMBER" \
  --dart-define=SIGN_IN_WITH_APPLE=true

# config-only already ran pod install; run it again so a failure there stops the build here.
cd ios
pod install

exit 0
