# Google Play "Data safety" va App Store "App Privacy" javoblari

Bu javoblar Chess Hop koduga mos: AdMob reklama, Firebase reyting va do'kon xaridlari.
Koddagi biror narsani o'zgartirsangiz, bu javoblarni ham yangilang.

## Google Play: Data safety

**Ilova foydalanuvchi ma'lumotlarini to'playdimi yoki ulashadimi?** Ha.
**Barcha ma'lumotlar uzatishda shifrlanganmi?** Ha (HTTPS).
**Foydalanuvchi ma'lumotlarini o'chirishni so'ray oladimi?** Ha: o'yindagi "Reytingdan chiqish" tugmasi yoki email orqali.

| Ma'lumot turi | To'planadimi | Ulashiladimi | Maqsad | Majburiymi |
|---|---|---|---|---|
| Device or other IDs (reklama ID) | Ha | Ha (Google AdMob) | Advertising or marketing, Analytics | Majburiy (bepul versiyada) |
| App interactions (reklama bilan ishlash) | Ha | Ha (Google AdMob) | Advertising or marketing | Majburiy |
| Crash logs / Diagnostics | Ha | Ha (Google AdMob SDK) | Analytics | Majburiy |
| Approximate location (IP orqali) | Ha | Ha (Google AdMob) | Advertising or marketing | Majburiy |
| Name (reytingdagi taxallus) | Ha | Yo'q* | App functionality | **Ixtiyoriy** |
| Other user-generated content: mamlakat va rekord | Ha | Yo'q* | App functionality | **Ixtiyoriy** |
| Purchase history | Ha | Yo'q | App functionality | Ixtiyoriy |

\* Reyting boshqa o'yinchilarga ko'rinadi, lekin bu "ulashish" hisoblanmaydi, chunki ma'lumot uchinchi tomon kompaniyaga berilmaydi. Firebase sizning xizmat ko'rsatuvchingiz (service provider).

## Apple: App Privacy (App Store Connect)

**Data Used to Track You:** Device ID (Advertising Data). Faqat foydalanuvchi ATT oynasida ruxsat bersa ishlatiladi.

**Data Linked to You:** yo'q. Reyting anonim ID bilan saqlanadi.

**Data Not Linked to You:**
- Identifiers: Device ID, ya'ni reklama (Third-Party Advertising)
- Usage Data: Advertising Data (Third-Party Advertising)
- Diagnostics: Crash Data (Analytics)
- User Content: Other User Content, ya'ni reytingdagi taxallus, mamlakat va rekord (App Functionality)
- Purchases: Purchase History (App Functionality)

## Kontent reytingi anketasi (IARC)
- Zo'ravonlik, qo'rqinchli sahna, so'kinish, qimor: **Yo'q**
- Foydalanuvchilar o'zaro muloqot qiladimi: **Yo'q**. Reytingda faqat taxallus ko'rinadi, chat yo'q.
- Raqamli xaridlar: **Ha**
- Natija odatda **Everyone / 3+** bo'ladi. Target audience bo'limida esa **13+** tanlanadi.
