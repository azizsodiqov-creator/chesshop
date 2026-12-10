#!/bin/bash
# Builds the signed Play Store bundle with real ads (TESTING=false), then restores the test setting.
set -e
cd /home/user/chess-hop/app
export PATH=/opt/node24/bin:$PATH ANDROID_HOME=/home/user/android-sdk
W=/home/user/chess-hop/app/www;F="$W/hop.html $W/chess/app.js"
sed -i 's/^const TESTING=true;/const TESTING=false;/' $F
trap 'sed -i "s/^const TESTING=false;/const TESTING=true;/" /home/user/chess-hop/app/www/hop.html /home/user/chess-hop/app/www/chess/app.js' EXIT
for f in $F; do grep -q '^const TESTING=false;' $f; done
npx cap sync android >/dev/null 2>&1
cd android
ok=0;for i in 1 2 3 4 5; do if ./gradlew bundleRelease --no-daemon -q --max-workers=1 >/tmp/claude-0/s/889051419759/scratchpad/r.log 2>&1; then ok=1;break;fi;tail -3 /tmp/claude-0/s/889051419759/scratchpad/r.log;done
[ $ok = 1 ]
V=$(grep -o 'versionName "[^"]*"' app/build.gradle | cut -d'"' -f2)
cp app/build/outputs/bundle/release/app-release.aab /home/user/chess-hop/out/ChessHop-$V.aab
echo built /home/user/chess-hop/out/ChessHop-$V.aab
