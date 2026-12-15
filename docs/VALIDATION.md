# Doğrulama notları / Validation notes

Tarih / Date: 2026-12-15

## Türkçe

Bu belge, modelin çıktılarının dış kaynaklarla nasıl karşılaştırıldığını ve sınırlarını açıkça yazar.

### 1. Rüzgar hızı (100 m): REPA il ortalaması ile karşılaştırma

ETKB REPA il raporlarındaki **il geneli ortalama** değerleri ile modelin il değerleri:

| İl | REPA ortalama (m/s) | REPA en yüksek (m/s) | Model (m/s) |
|---|---|---|---|
| Çanakkale | 6,14 | – | 8,17 |
| Hatay | 5,04 | 9,01 | 7,53 |
| Muğla | 4,42 | 8,39 | 7,13 |
| Aydın | 4,59 | 9,69 | 7,00 |
| Eskişehir | 4,37 | 7,31 | 6,48 |
| Adana | 4,25 | 10,49 | 6,71 |
| Giresun | 3,98 | 8,89 | 5,42 |

- **Sıralama tutarlı:** Çanakkale > Hatay > Muğla/Aydın > Eskişehir/Adana > Giresun.
- **Değerler yüksektir:** Model, il ortalamasının yaklaşık 1,4–2,7 m/s üstündedir. Model il ortalamasını değil, rüzgar enerjisi için elverişli sahaları temsil eder. Bu nedenle sonuçlar "ilin ortalama rüzgarı" olarak okunmamalıdır.
- REPA sayfaları il adı içermez; il, dosya adından çıkarılmıştır. Bir sayfada ortalama kapasite faktörü, sayfadaki minimumun altında çıkmıştır.

### 2. Kapasite faktörü

- 2025 ulusal rüzgar payı %10,7–11,1, toplam üretim 362.992 GWh, ortalama kurulu güç yaklaşık 15 GW: işletmedeki filonun kapasite faktörü kabaca **%30–31**. Bu değer yayımlanmış bir rakam değil, bu kaynaklardan yapılmış bir hesaptır.
- Modelin en iyi sınıftaki ilçelerinin ortalaması yaklaşık %40'tır. En iyi sahalar için makul, tipik saha için iyimserdir.
- Bu nedenle kapasite faktörü üst sınırı %54'ten **%45'e** düşürüldü.
- REPA kapasite faktörü haritası 3 MW türbin varsayar; model 4,5 MW / 120 m kullanır, doğrudan kıyaslanamaz.

### 3. Bilinen sınırlar

- Referans rüzgar noktaları elle girilmiş yaklaşık değerlerdir; ölçüm ya da kalibrasyon değildir.
- Global Wind Atlas ile doğrudan karşılaştırma yapılmadı.
- Yalnızca yedi il karşılaştırıldı.

### Kaynaklar
- REPA il raporları: https://repa.enerji.gov.tr/REPA/iller/CANAKKALE-REPA.pdf (ve HATAY, MUGLA, AYDIN, ESKISEHIR, ADANA, GIRESUN)
- Ember, Türkiye Elektrik Görünümü 2026: https://ember-energy.org/tr/chapter/ruzgar-ve-gunes/
- 2025 elektrik üretimi: https://www.alomaliye.com/2026/01/21/2025-yilinda-elektrik-uretim-ve-tuketiminde-rekor/
- Kurulu güç: https://www.dailysabah.com/business/energy/wind-capacity-in-turkiye-nears-16000-mw-after-record-2025-gains/amp

## English

This document records how model outputs compare with external sources, and where the limits are.

- **Wind speed (100 m):** Province values rank consistently with the REPA province means, but sit about 1.4–2.7 m/s above them. The model represents wind-favourable sites, not province-wide averages. See the table above.
- **Capacity factor:** Turkiye's 2025 fleet averaged roughly 30–31% (our own calculation from the sources above). The top model class averaged about 40%, so the cap was lowered from 54% to 45%. REPA assumes a 3 MW turbine, so its map is not directly comparable.
- **Limits:** Reference points are hand-entered approximations. No direct Global Wind Atlas comparison was made. Only seven provinces were compared.
