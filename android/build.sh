#!/bin/bash
# Builds and signs the demo APK without Gradle. Usage: build.sh <output.apk>
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; TC="$HERE/../toolchain"
export JAVA_HOME="$TC/jdk/Contents/Home"; export PATH="$JAVA_HOME/bin:$PATH"
BT="$TC/sdk/build-tools/34.0.0"; AJ="$TC/sdk/platforms/android-34/android.jar"
OUT="$1"; W="$HERE/build"; rm -rf "$W"; mkdir -p "$W/gen" "$W/classes" "$W/dex"
"$BT/aapt2" compile --dir "$HERE/res" -o "$W/res.zip"
"$BT/aapt2" link -o "$W/base.apk" -I "$AJ" --manifest "$HERE/AndroidManifest.xml" -A "$HERE/assets" --java "$W/gen" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code 1 --version-name 1.0 "$W/res.zip"
javac -source 8 -target 8 -bootclasspath "$AJ" -Xlint:-options -d "$W/classes" $(find "$HERE/src" "$W/gen" -name '*.java')
"$BT/d8" --lib "$AJ" --min-api 24 --output "$W/dex" $(find "$W/classes" -name '*.class')
(cd "$W/dex" && zip -q -j "$W/base.apk" classes.dex)
"$BT/zipalign" -p -f 4 "$W/base.apk" "$W/aligned.apk"
KS="$HERE/demo-signing.keystore"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass relisysdemo -keypass relisysdemo -alias demo -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Relisys Order Demo" >/dev/null 2>&1
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:relisysdemo --key-pass pass:relisysdemo --out "$OUT" "$W/aligned.apk"
"$BT/apksigner" verify "$OUT" && echo "Built $OUT ($(du -h "$OUT" | cut -f1))"
