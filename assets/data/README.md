# Quran data

- `quran/<n>.json`: Uthmani text of surah n, one string per verse. Source: quranenc.com via the `quran-json` package (licence in that package: CC BY-SA 4.0 / CC BY 4.0). Text must not be altered.
- `tafsir/<n>.json`: Al-Tafsir Al-Muyassar, one entry per verse. Source: the `ar.muyassar` edition of the Al Quran Cloud data. Copyright: King Fahd Glorious Quran Printing Complex (مجمع الملك فهد لطباعة المصحف الشريف). Must not be altered; credit is shown in the app.
- `quran/meta.json`: surah names, verse counts and the 30 juz start positions.

The files were generated with a script that checks: 114 surahs, 6,236 verses, the same verse count per surah in both sources, and verse numbers in order.
