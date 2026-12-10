# Chess Hop: do'konga chiqarish qo'llanmasi

Bu papka o'yinni Android (Google Play) va iOS (App Store) ilovasiga aylantirish uchun tayyorlangan.
O'yinning o'zi `www/index.html` faylida. U ilovani [Capacitor](https://capacitorjs.com) orqali o'raydi.

```
chess-hop/
  www/index.html        o'yin (3D, 3 til, reklama va xarid kodi)
  www/three.min.js      3D kutubxona (internetsiz ishlashi uchun ichida)
  www/privacy.html      maxfiylik siyosati (do'konlar talab qiladi)
  store/                ikonka, feature graphic, skrinshotlar, do'kon matnlari
  capacitor.config.json ilova ID: uz.chesshop.game
  package.json
```

## 0. Kerakli narsalar
- Kompyuterda **Node.js 18+**.
- Android uchun: **Android Studio**.
- iOS uchun: **Mac kompyuter va Xcode**. Windows'da iOS ilova yig'ib bo'lmaydi.
- **Google Play Console** akkaunti: bir martalik $25.
- **Apple Developer Program**: yiliga $99.
- **Google AdMob** akkaunti: bepul, admob.google.com.

## 1. Loyihani ishga tushirish
```bash
npm install
npx cap add android
npx cap add ios          # faqat Mac'da
npx cap sync
```

## 2. AdMob sozlash (reklamadan pul topish uchun)
1. admob.google.com saytida 2 ta ilova qo'shing: Android va iOS.
2. Har biri uchun 3 ta **Ad unit** yarating: Banner, Interstitial va Rewarded.
3. `www/index.html` faylida `AD_IDS` qismidagi test ID'larni o'zingiznikiga almashtiring.
   Shu faylda `const TESTING=true;` qatorini `false` qiling, faqat do'konga yuborishdan oldin.
   **Diqqat:** sinov paytida o'z reklamangizni bosmang, AdMob akkauntni bloklaydi.
4. **Android:** `android/app/src/main/AndroidManifest.xml` faylida `<application>` ichiga qo'shing:
   ```xml
   <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
              android:value="ca-app-pub-XXXXXXXX~YYYYYYYY"/>
   ```
5. **iOS:** `ios/App/App/Info.plist` fayliga quyidagilarni qo'shing:
   - `GADApplicationIdentifier` = sizning iOS App ID'ingiz
   - `NSUserTrackingUsageDescription` = "Reklamani sizga moslash uchun ruxsat so'raymiz"
   - `SKAdNetworkItems`: Google ro'yxati shu yerda: developers.google.com/admob/ios/quick-start
6. AdMob'da **Privacy & messaging** bo'limida GDPR rozilik oynasini yoqing. Kod uni o'zi ko'rsatadi.
7. Saytingizga `app-ads.txt` faylini qo'ying. AdMob qanday yozishni ko'rsatadi.

## 3. "Reklamasiz" xaridini sozlash
- **Google Play Console**: Monetize, keyin In-app products bo'limida mahsulot yarating.
  ID: `remove_ads`, narxi masalan $2.99.
- **App Store Connect**: In-App Purchases bo'limida **Non-Consumable** mahsulot yarating, ID: `remove_ads`.
- Ikkinchi mahsulot: **`all_worlds`** (Non-Consumable, masalan $1.99). U barcha olamlarni ochadi.
- Kod `cordova-plugin-purchase` orqali ishlaydi. "Xaridlarni tiklash" tugmasi ham bor, Apple buni talab qiladi.
- Brauzerdagi versiyada xarid **sinov rejimida** ishlaydi va pul olinmaydi.

## 4. Ikonka va splash
`store/icon-1024.png` faylidan barcha o'lchamlarni avtomatik yasang:
```bash
npm i -D @capacitor/assets
mkdir -p assets && cp store/icon-1024.png assets/icon.png
npx capacitor-assets generate --iconBackgroundColor '#2f5bff' --splashBackgroundColor '#e4ecff'
```

## 5. Ilovani yig'ish
- **Android:** `npx cap open android`, keyin Android Studio'da Build, Generate Signed Bundle (.aab).
  Imzo kalitini (keystore) albatta saqlab qo'ying: yo'qolsa, ilovani yangilab bo'lmaydi.
- **iOS:** `npx cap open ios`, keyin Xcode'da Signing bo'limida Team'ni tanlang, Product, Archive, Distribute.

## 6. Do'kon sahifasi
- Matnlar `store/listing.md` faylida, 3 tilda.
- Rasmlar: `store/icon-512.png` (Play), `store/icon-1024.png` (App Store), `store/feature-1024x500.png` (Play),
  `store/screen-*.png` (telefon skrinshotlari, 1080x1920).
- Maxfiylik siyosati: `www/privacy.html` ichidagi [YOUR EMAIL] va boshqa joylarni to'ldiring.
  Keyin uni internetga joylang (masalan, GitHub Pages) va havolasini ikkala do'konga kiriting.
- Play Console, Target audience bo'limida **13+** ni tanlang. Shunda ilova bolalar dasturiga tushmaydi va reklama cheklanmaydi.
- Data safety bo'limida quyidagilarni belgilang: Device or other IDs (AdMob), Purchase history (xarid).

## 7. Reklama qanday ishlaydi (kodda tayyor)
| Turi | Qachon | Izoh |
|---|---|---|
| Banner | Pastda doim | "Reklamasiz" xaridi bilan yo'qoladi |
| Interstitial | Har 3 o'yindan keyin, kamida 45 soniya oralig'ida | "Qayta o'ynash" bosilganda chiqadi. Xariddan keyin yo'qoladi |
| Rewarded | O'yin tugaganda "Davom etish" | Har o'yinda 1 marta. Xariddan keyin ham qoladi, chunki o'yinchi o'zi tanlaydi |

## 8. Chiqarishdan oldin tekshiruv
- [ ] Test reklama ID'lari almashtirildi, `TESTING=false`
- [ ] AdMob App ID Manifest va Info.plist'ga qo'shildi
- [ ] `remove_ads` mahsuloti ikkala do'konda yaratildi
- [ ] privacy.html to'ldirildi va internetga joylandi
- [ ] Firebase sozlandi va `FIREBASE` qatori to'ldirildi
- [ ] Data safety va App Privacy anketalari `store/data-safety.md` bo'yicha to'ldirildi
- [ ] Haqiqiy telefonda sinab ko'rildi: sakrash, reklama, xarid, xaridni tiklash
- [ ] Android: Internal testing'ga yuklandi. Yangi shaxsiy akkauntlarda 12 ta testerni 14 kun davomida sinovdan o'tkazish talab qilinadi
- [ ] iOS: TestFlight orqali sinaldi

## 9. Olamlar, tangalar, musiqa
- 8 ta olam bor: Klassik, Mevalar, Raqamlar, Davlatlar, Pianino, O'zbekiston, Kosmos va Bayram. Bayram olami fasl bo'yicha o'zgaradi: Yangi yil, Navro'z yoki Bayram.
- Kodi `www/worlds.js` faylida. Bayroqlar `www/flags.js` faylida, ular kodda chiziladi va rasm fayli kerak emas.
- Tangalar kublar ustida chiqadi. Kunlik sovg'a 7 kunlik zanjir bo'yicha beriladi: 5, 10, 15, 20, 25, 30, 50 tanga.
- **Musiqa** (`www/music.js`) to'liq kodda yozilgan. Notalarni dastur o'zi yaratadi, shuning uchun litsenziya kerak emas va musiqa sizniki.
  Agar keyinroq tayyor musiqa qo'shmoqchi bo'lsangiz, tijoriy foydalanishga ruxsati bor manbadan oling va litsenziya hujjatini saqlab qo'ying.

## 10. Reyting (dunyo va mamlakatlar)
Brauzerdagi versiyada reyting Claude sahifasining umumiy bazasida ishlaydi. Telefon ilovasida esa reyting **Firebase** orqali ishlaydi. Kod tayyor, faqat sozlash qoldi (taxminan 15 daqiqa):

1. console.firebase.google.com saytida **Add project** tugmasini bosing va "chess-hop" nomli loyiha yarating. Google Analytics shart emas.
2. **Build**, keyin **Authentication** bo'limida **Get started** tugmasini bosing. **Sign-in method** bo'limida **Anonymous** usulini yoqing.
3. **Build**, keyin **Firestore Database** bo'limida **Create database** tugmasini bosing. Joylashuv sifatida `eur3` yoki o'zingizga yaqinini tanlang, **production mode** rejimida yarating.
4. Firestore'ning **Rules** bo'limiga `firebase/firestore.rules` faylining matnini qo'yib, **Publish** tugmasini bosing.
5. **Project settings**, keyin **General** bo'limida **Add app** orqali **Web** ilova qo'shing. U ko'rsatgan `apiKey` va `projectId` qiymatlarini oling.
6. `www/index.html` faylida quyidagi qatorni toping:
   `const FIREBASE=null;`
   va uni shunday o'zgartiring:
   `const FIREBASE={apiKey:'AIza...',projectId:'chess-hop-xxxxx'};`
7. `npx cap sync` buyrug'ini ishga tushirib, ilovani qayta yig'ing.

Xavfsizlik bo'yicha izohlar:
- Google Cloud Console'ning **APIs and Services**, **Credentials** bo'limida API kalitni cheklang: faqat *Identity Toolkit API*, *Token Service API* va *Cloud Firestore API* qolsin.
- Qoidalar har bir o'yinchiga faqat o'z qatorini yozishga ruxsat beradi va 100 000 dan katta natijani qabul qilmaydi. Lekin o'yin telefonda ishlagani uchun, qo'lda soxta natija yozishni to'liq to'xtatib bo'lmaydi. O'yin mashhur bo'lsa, Firebase **App Check** xizmatini yoqing.
- Bepul Spark tarifi kuniga 50 000 o'qish va 20 000 yozishgacha yetadi. Bu boshlanishiga bemalol yetarli.

## 11. Do'kon hujjatlari
- `store/iap-setup.md`: `remove_ads` va `all_worlds` xarid mahsulotlarini yaratish bo'yicha qadamlar.
- `store/data-safety.md`: Google Play "Data safety", Apple "App Privacy" va kontent reytingi anketalariga tayyor javoblar.
- `www/privacy.html`: reyting va xaridlar bo'limi qo'shildi. [YOUR EMAIL] va [DATE] joylarini to'ldiring.
