# Xarid mahsulotlarini yaratish (qadamma-qadam)

O'yin kodi 2 ta mahsulot ID'sini kutadi. ID'lar **aynan shunday** yozilishi kerak:

| ID | Turi | Narxi (tavsiya) | Nima beradi |
|---|---|---|---|
| `remove_ads` | Non-consumable | $2.99 | Banner va o'yinlar orasidagi reklamani o'chiradi |
| `all_worlds` | Non-consumable | $1.99 | Barcha olamlarni ochadi |

## Google Play Console
Avval ilovaning birinchi .aab faylini **Internal testing** kanaliga yuklang. Busiz mahsulot yaratib bo'lmaydi.
1. **Monetize with Play**, keyin **Products**, keyin **In-app products** bo'limiga kiring va **Create product** tugmasini bosing.
2. Mahsulotni to'ldiring:
   - Product ID: `remove_ads`
   - Name: "Remove ads"
   - Description: "Removes banners and between-game ads"
   - Price: $2.99. **Set prices** tugmasi narxni boshqa valyutalarga o'zi o'tkazadi.
3. **Save**, keyin **Activate** tugmasini bosing.
4. Shu yo'l bilan `all_worlds` mahsulotini ham yarating: nomi "Unlock all worlds", narxi $1.99.
5. Xaridni pul to'lamasdan sinash uchun **Settings**, **License testing** bo'limiga Gmail manzilingizni qo'shing.

## App Store Connect
Avval **Business** bo'limida **Paid Apps Agreement** shartnomasini imzolang va bank hamda soliq ma'lumotlarini kiriting. Bu bo'lmasa, xaridlar ishlamaydi.
1. Ilovani oching, **Monetization**, keyin **In-App Purchases** bo'limida **+** tugmasini bosing.
2. Mahsulotni to'ldiring:
   - Type: **Non-Consumable**
   - Reference Name: "Remove ads"
   - Product ID: `remove_ads`
3. Narxni $2.99 qiling, nom va tavsifni kiriting. Inglizcha majburiy, ruscha va o'zbekchani ham qo'shish mumkin.
4. **Review Information** bo'limiga xarid oynasining skrinshotini yuklang.
5. Shu yo'l bilan `all_worlds` mahsulotini ham yarating.
6. Mahsulotlarni ilovaning birinchi versiyasi bilan birga **ko'rib chiqishga** yuboring: versiya sahifasidagi **In-App Purchases** bo'limida ularni belgilang.
7. Sinash uchun **Users and Access**, **Sandbox Testers** bo'limida test akkaunt oching.

## Tekshiruv
- [ ] Ikkala do'konda 2 tadan mahsulot bor, ID'lar to'g'ri
- [ ] Telefonda "Reklamasiz" xaridi ishlaydi va banner yo'qoladi
- [ ] "Barcha olamlar" xaridi ishlaydi va hamma olamlar ochiladi
- [ ] Ilovani o'chirib qayta o'rnatgach, "Xaridlarni tiklash" tugmasi ikkala xaridni qaytaradi
