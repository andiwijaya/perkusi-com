# Rencana upgrade Rhythm Studio

4 Desember 2026. Rencana ini memakai audit Studio publik pada revisi `be68c92` sebagai titik awal. Angka di kolom target merupakan usulan kriteria penerimaan. Jalankan uji melalui editor, tombol Play, dan unduhan WAV yang akan dipakai musisi.

| Tahap | Hasil bagi pengguna | Bukti utama untuk lanjut |
| --- | --- | --- |
| 1. Percepat Play | Musisi segera mendengar pola setelah menekan Play dan bisa berulang kali mencoba edit. | Play ulang ≤500 ms pada persentil ke-95, tanpa dekode tambahan untuk proyek yang sama. |
| 2. Mode Lagu | Musisi dapat merangkai bagian lagu, memainkannya sekali sampai outro, dan mengekspor seluruh lagu. | Proyek 5 menit bisa disimpan, dibuka kembali, dimainkan, dan diunduh sebagai WAV berdurasi tepat. |
| 3. Multi-instrumen | Musisi dapat menulis melodi, bass, dan akor yang berbunyi bersama drum, kendhang, dan loop. | Akor tiga nada, bass, melodi, dan ritme terdengar pada posisi yang ditulis dalam playback dan WAV. |

## Tahap 1. Percepat Play

Audit menemukan 49 sampel disiapkan saat membuka Studio. Pada demo Cublak-Cublak Suweng, waktu dari klik ke sinyal pertama mencapai 7,31 detik dalam satu uji desktop. Pada tiga kali Play untuk demo yang sama, setiap klik kembali mendekode 49 sampel playback dan 15 sampel render.

**Urutan pengerjaan**

1. Pisahkan indikator “siap memainkan proyek ini” dari “seluruh pustaka siap”. Dahulukan sampel aransemen aktif. Jika pengguna memilih pad lain, tampilkan status pemuatan pad tersebut.
2. Gunakan kembali buffer yang sudah didekode dan hasil kalibrasi level yang masih berlaku. Perubahan judul boleh memakai hasil lama. Perubahan yang memengaruhi bunyi harus memperbarui hasilnya. Simpan level yang benar-benar dipakai saat playback agar ekspor sesudah edit mixer mengikuti level yang didengar.
3. Hilangkan kebutuhan merender seluruh aransemen sebelum bunyi pertama. Untuk proyek baru atau baru diedit, siapkan level awal yang terukur dan dibatasi oleh proteksi output. Pastikan Stop atau penggantian proyek selama persiapan membatalkan pemutaran yang tertunda.

**Cara menguji dan target lulus**

| Skenario | Prosedur dan target |
| --- | --- |
| Pertama membuka Studio | Pakai proyek contoh dengan kick di langkah pertama. Buka 20 sesi dengan cache kosong pada profil jaringan 10 Mbit/detik dan latensi 80 ms. Target p95 dari navigasi sampai proyek siap ≤4 detik dan dari klik Play sampai sinyal pertama ≤1 detik setelah siap. Catat kedua ukuran secara terpisah. |
| Play ulang | Setelah proyek siap, jalankan 30 siklus Stop → Play pada Chrome desktop dan Android kelas menengah fisik. Ukur waktu klik sampai sinyal pada keluaran master, laporkan p50 dan p95 per perangkat. Target p95 ≤500 ms dan nol dekode tambahan untuk proyek identik selama cache masih tersedia. |
| Edit dan pemulihan | Ganti judul, ubah satu nada dan level bass, ganti kit, tekan Stop saat loading, lalu gagalkan satu sampel dan coba lagi. Periksa nada dan level yang terdengar, pemulihan sampel, serta apakah playback lama berhenti. Bandingkan rekaman keluaran master dengan WAV setelah edit mixer. |

Titik perubahan ada di [tombol Play](../../src/studio/main.js), [persiapan sampel](../../src/studio/preload.js), dan [pengelolaan cache saat render](../../src/audio/collection-preload.js). Jadikan [pengujian kesetaraan playback dan WAV](../../scripts/test-wav-parity.mjs) acuan pembandingan audio.

## Tahap 2. Mode Lagu penuh lima menit

Editor saat audit menerima 16 pola dan delapan birama dalam satu urutan putar. Pada 96 BPM, delapan birama 4/4 berdurasi 20 detik. Eksportir juga membatasi jumlah frame dan anggaran memori 32 MiB. Untuk lima menit pada 48 kHz, data audio WAV stereo 16-bit sendiri berukuran 57,6 MB.

**Urutan pengerjaan**

1. Buat model bagian lagu yang menyimpan nama bagian, referensi pola, urutan, dan jumlah pengulangan. Versikan format proyek, dukung pembacaan proyek Studio lama, lalu perbarui validator, simpan otomatis, undo/redo, serta impor dan ekspor proyek. Uji ukuran proyek yang tersimpan terhadap batas impor lama 64 KiB dan tetapkan batas format baru dari hasil pengukuran. Uji kapasitas berdasarkan durasi pada seluruh rentang tempo yang didukung.
2. Tambahkan pilihan **Putar sekali** dan **Loop**, penunjuk bagian/birama, serta mulai dari bagian yang dipilih. Gunakan satu urutan kejadian musikal untuk playback dan ekspor. Jadwalkan bagian yang mendekati posisi putar.
3. Render dan enkode WAV panjang secara bertahap. Bawa ekor nada, fase loop, dan kondisi mixer melintasi batas potongan. Bedakan ukuran file akhir dari memori kerja sementara. Sediakan progres dan pembatalan yang membebaskan sumber daya agar ekspor dapat diulang.

**Lagu uji** dimulai dengan Intro 8 birama → Bait 24 → Reff 16 → Bait 24 → Reff 16 → Bridge 8 → Reff 16 → Outro 8. Total **120 birama, 4/4, 96 BPM = 300 detik**. Beri setiap bagian pembuka yang dapat dikenali dan letakkan pukulan khas pada birama terakhir.

| Skenario | Prosedur dan target |
| --- | --- |
| Perjalanan pengguna | Susun lagu di editor, simpan, unduh proyek, dan impor kembali pada sesi kosong. Bandingkan urutan, pengulangan, tempo, dan mix. Buka juga proyek lama delapan birama dan bandingkan bunyinya dengan versi acuan. |
| Transport | Jalankan lima menit penuh. Cocokkan posisi setiap pergantian bagian dengan partitur. Mode Putar sekali harus berhenti setelah outro. Mode Loop harus kembali ke intro tepat sekali pada batas tersebut. Uji Pause/Lanjut di peralihan bait–reff dan mulai langsung dari bridge. |
| Durasi dan isi WAV | Unduh hasil melalui UI. Verifikasi stereo PCM 16-bit, 48 kHz, tepat **14.400.000 frame**. Cocokkan penanda awal, setiap pergantian bagian, dan pukulan terakhir dengan keluaran live. Periksa sambungan potongan yang dilintasi nada panjang untuk mendeteksi bunyi klik, celah, atau nada ganda. |
| Tempo dan ketahanan | Ulangi perhitungan dengan 75 birama pada 60 BPM dan 225 birama pada 180 BPM. Gunakan instrumen tanpa loop sampel yang terkunci di 96 BPM untuk dua kasus ini. Batalkan ekspor di tengah, ulangi sampai selesai, lalu jalankan tiga ekspor berturut-turut pada Android. Catat puncak memori dan periksa pelepasan buffer tiap putaran. Ulangi target Play dari tahap 1 pada lagu panjang. |

Titik perubahan ada di [model pola dan urutan lagu](../../src/project/studio-model.js), [penjadwalan](../../src/audio/sequencing.js), dan [ekspor WAV](../../src/audio/studio-exporter.js).

## Tahap 3. Kembangkan multi-instrumen

Saat audit, ansambel enam keluarga suara menjadwalkan 864 dari 864 pukulan/nada selama satu menit. Uji padat menjadwalkan 1.664 dari 1.664 pukulan/nada bersama enam loop dalam 20 detik. Pengembangan pertama dapat berfokus pada kosakata musik. Gitar dan bass masing-masing memiliki tiga nada, bilah lima nada, dan jalur gitar menyimpan satu nada per langkah.

**Urutan pengerjaan**

1. Tentukan nada yang diperlukan satu lagu contoh. Prioritaskan bass untuk nada dasar C, A, F, G dan bank gitar yang dapat membentuk progresi C–Am–F–G. Lengkapi sampel dan informasi sumbernya, lalu muat hanya nada yang dipakai.
2. Tambah durasi nada dan kemampuan menulis beberapa nada pada langkah gitar yang sama. Pertahankan bass monofonik. Sediakan cara memasukkan, memilih, dan menghapus satu nada dalam akor pada desktop dan layar sentuh. Pastikan proyek lama dengan satu nada per langkah dapat dibaca.
3. Tetapkan bagaimana mesin mendahulukan bunyi jika batas suara aktif tercapai. Ukur jumlah nada yang diminta, dijadwalkan, dan terpotong. Uji keputusan tersebut bersama kontrol volume, pan, mute, dan solo setiap keluarga instrumen.

| Skenario | Prosedur dan target |
| --- | --- |
| Akor dan mixer | Susun C–Am–F–G dengan tiga nada gitar serentak tiap akor, bass mengikuti nada dasar, bilah memainkan melodi, dan drum, kendhang, serta loop memberi ritme. Solo gitar untuk memeriksa ketiga nada, lalu solo bass untuk memeriksa durasi dan pergantiannya. Uji mute dan pan satu per satu, dengarkan mix penuh, dan bandingkan dengan WAV. |
| Kepadatan dan penyimpanan | Jalankan kembali dua proyek audit. Targetnya 864/864 dan 1.664/1.664 pukulan/nada pada langkah yang benar. Tambahkan akor rapat dan ekor nada yang saling bertumpuk. Periksa jumlah nada pada beban yang didukung dan perilaku yang dirancang saat batas suara terlampaui. Simpan, buka, dan ekspor ulang untuk memverifikasi akor serta durasi. |
| Uji akhir | Mainkan lagu lima menit dari tahap 2 dengan seluruh keluarga instrumen aktif. Pastikan pergantian bagian, nada terakhir, waktu Play, dan WAV masih memenuhi kriteria sebelumnya. Dengarkan satu putaran pada headphone dan speaker ponsel untuk menilai keseimbangan musikal. |

Titik perubahan ada di [model komposisi](../../src/project/composition-model.js), [pemutaran instrumen](../../src/audio/composition.js), serta bank [bass](../../src/project/bass.js) dan [gitar](../../src/project/guitar.js).

## Cara mengambil keputusan rilis

Gunakan Chrome desktop dan satu Android kelas menengah fisik sebagai perangkat acuan. Catat model, versi browser, konfigurasi jaringan, revisi build, dan hasil per perangkat. Tambahkan uji sentuh, audio setelah interupsi, dan unduhan WAV pada Safari iPhone untuk cakupan lintas browser. Catat hasil emulator dan perangkat fisik secara terpisah.

Pada tiap kandidat, jalankan `npm test` dan `npm run build`, kemudian `npm run test:wav` untuk memeriksa kesetaraan audio. Pada tahap 2 dan 3, tambahkan `npm run test:projects` serta `npm run test:studio-history` untuk proyek dan riwayat edit. Perluas pengujian tersebut dengan lagu lima menit dan akor yang dijelaskan di atas. Simpan hasil waktu, log kejadian, dan WAV di bukti QA tiap tahap. Lanjutkan ke tahap berikutnya setelah alur pengguna dan kriteria tahap aktif lulus pada build yang sama.
