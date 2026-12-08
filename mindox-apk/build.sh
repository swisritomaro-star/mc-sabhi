#!/bin/bash
set -e
cd ~/mindox-apk
BT=~/android-sdk/build-tools/33.0.2
AJ=~/android-sdk/platform-33/android.jar
export PATH=~/jdk17/bin:$PATH

echo "== sync web assets =="
rsync -a --delete --exclude tests ~/mindox/ assets/www/

echo "== aapt2 compile =="
$BT/aapt2 compile --dir res -o compiled.zip
echo "== aapt2 link =="
rm -rf src-gen && mkdir -p src-gen
$BT/aapt2 link -o unsigned.apk -I $AJ --manifest AndroidManifest.xml -A assets \
  --java src-gen compiled.zip --min-sdk-version 23 --target-sdk-version 33
echo "== javac =="
rm -rf classes && mkdir -p classes
javac -classpath $AJ -d classes $(find src-gen src -name "*.java")
echo "== d8 =="
rm -rf dex && mkdir -p dex
$BT/d8 --lib $AJ --output dex $(find classes -name "*.class")
zip -j unsigned.apk dex/classes.dex >/dev/null
echo "== zipalign + sign =="
$BT/zipalign -f -p 4 unsigned.apk aligned.apk
$BT/apksigner sign --ks ~/keystore-mc.jks --ks-pass pass:$MC_KEYSTORE_PASS --out MINDOX.apk aligned.apk
$BT/apksigner verify MINDOX.apk && echo BUILD-OK
ls -la MINDOX.apk
