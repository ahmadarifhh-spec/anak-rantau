# Anak Rantau

Game 3D dunia terbuka di browser (laptop dan HP) dengan peta asli seluruh Jakarta: jalan, gang, sungai, rel, dan bentuk bangunan.

Main: https://ahmadarifhh-spec.github.io/anak-rantau/

## Menjalankan
Buka lewat server web, misalnya `python3 -m http.server` dari folder repositori, lalu buka alamatnya.

## Kendali
Laptop: WASD jalan, 1/2/3 pilih jalan/jalan cepat/lari, Shift lari sesaat, Spasi lompat/rem, F naik/turun, E aksi (beli, ngobrol, foto), J pukul, H klakson, R radio, C ganti kamera (Sedang, Wide, POV), M peta, G garasi, I keadaan diri, T HP, B buku harian. HP: tuas kiri dan tombol di layar.

## Isi folder
- `src/gen.js`, `worker.js`: membangun kota per petak 512 m dari data peta
- `src/dunia.js`: pemuatan petak, langit, cahaya, cuaca, tumbukan
- `src/lalu.js`: lalu lintas dan pejalan kaki; `src/hidup.js`: hujan, pedagang keliling, kereta, hewan, dan lainnya
- `src/orang.js`: warga (sendi ditekuk di shader); `src/model.js`: kendaraan dan perabot
- `src/bahan.js`, `src/pasca.js`: bahan permukaan dan tahap akhir gambar (bayangan celah, sinar, pantulan, warna)
- `src/amuk.js`: reaksi warga saat pemain bikin masalah (nimbrung, ganti rugi, keroyokan) dan kejahatan warga lain yang berakhir ditangkap polisi; `src/sekat.js`: pagar, tembok, dan perabot yang tergambar otomatis jadi padat
- `src/kokpit.js`: kamera POV dengan stang, tangan, meter yang hidup, dan spion yang memantulkan jalan di belakang; bentuknya dipahat `tools/kokpit/` ke `data/kokpit.json`
- `src/wilayah.js`: 44 kecamatan, tempat khasnya, dan kapal ke Kepulauan Seribu; `src/khas.js`: bentuk bangunan khas; letaknya dihitung `tools/khas/letak.mjs`, petak pulau digabung `tools/khas/gabung.py`
- `src/cahaya.js`: peta cahaya setempat (lampu jalan, toko, tenda, lampu kendaraan) dan peta keterbukaan langit (gang teduh)
- `src/waktu.js`, `src/jam.js`: ritme kota 24 jam (kepadatan, siapa yang lewat, hari dalam sepekan) dan jam buka toko serta pedagang
- `src/asmara.js`: tokoh, pertemuan, kencan, jadian, ngambek, cemburu, putus, lamaran, dan pernikahan
- `src/main.js`: pemain, kendaraan, misi, petugas, tampilan
- `src/adegan.js`: adegan warga di pinggir jalan (nongkrong, catur, gitaran, tukang sayur, juru parkir, galian, dan lainnya); `src/pembuka.js`: pembuka dari peta langit turun ke jalan
- `src/fisika.js` (Jolt Physics): kendaraan ringsek, orang terpental, dan barang jalanan; `src/navi.js`, `navi-kerja.js` (Recast): petugas mencari jalan di gang; `src/efek.js` (Effekseer): percikan, asap, api, cipratan, kembang api
- `src/diri.js`: diri pemain (membuat tokoh, HP, buku harian, teman jalan, libur, mimpi); `src/rasa.js`: tujuh kebutuhan, perasaan, dan suara batin; `src/kamar.js`: kamar kos dan pintunya; `src/pesan.js`: isi pesan, tujuan libur, dan cerita mimpi; `src/udara.js`: debu dan daun di udara
- `src/ruang.js`: masuk dan keluar gedung, berjalan di dalam, pegawai dan pengunjung, keranjang belanja, cermin; `src/tempat.js`: 32 jenis tempat dan semua kegiatannya; `src/perabot.js`: perabot, lantai, dinding, dan rak barang
- `src/tetangga.js`: 14 warga tetap di Blok M dengan nama, rumah, jadwal, kepercayaan, ingatan, utang, dan gosip; `src/nasib.js`: usia, latar, kesehatan, reputasi, bank, tagihan, utang, investasi, rumah, dan transportasi; `src/kerja.js`: delapan karier dan lima usaha; `src/takdir.js`: kejadian tanpa penanda misi, kabar kota, linimasa, dan akibat permanen; `src/lakon.js`: layar keputusan dan bilah ketepatan
- `src/laga.js`: nyawa, tenaga, perkelahian, kerusakan kendaraan, tingkat, tantangan harian, dan tingkat kesulitan; `src/perilaku.js`: kegiatan warga sendiri, kejadian di jalan, dan ajakan pemain; `src/tugas.js`: patroli kota, tim ambulans, dan balap malam
- `src/kasus.js`: panduan hari pertama dan kasus bersambung lima babak; kawasan khas (Kota Tua, Glodok, Tanah Abang) dan bentuk menara ada di `src/gen.js`
- `src/nilai.js`, `src/jaring.js`: penilaian dan komentar pemain tanpa akun lewat jaringan publik Nostr (pustaka tanda tangan `vendor/noble`, MIT); dibaca di `komentar.html`
- `src/ucap.js` dan `suara/`: suara orang, rekaman per kalimat (2 pria, 2 wanita, 1 Ibu) yang diambil sepotong-sepotong; dibuat dengan `tools/suara` memakai model Supertonic 3
- `src/asal.js`, `src/pulang.js`, `src/kampung.js`: daerah asal (Padang, Tegal, Madura, Medan), tahapan Jalan Pulang, kiriman uang, panggilan video, mudik, dan kampung 3D; `src/hujan.js`: berteduh, payung, jas hujan, ojek payung
- `src/milik.js`: kepemilikan (kendaraan, properti, barang), kredit, sewa, pajak, servis, modifikasi, dan delapan tahap kekayaan; `src/pamer.js`: showroom motor, galeri mobil, kantor properti, pusat usaha, dan toko barang; `src/bisnis.js`: sebelas usaha dari warung sampai grup; `src/jalur.js`: enam jalur karier; `src/cobaan.js`: kejadian acak, akibatnya, tujuh hari pertama, dan jalan hidup lain; `src/awal.js`: pembukaan di Stasiun Pasar Senen
- `src/kawan.js`, `harian.js`, `adu.js`, `gerak.js`, `online.js`: cerita Kabar Rumah, duel, studio gerak, dan sprint dua perangkat; `src/pulih.js`, `ringan.js`: pemulihan dan mode ringan
- `tools/orang/lod.mjs`: membuat ulang model orang jarak menengah dan jauh dari model rinci (paket npm meshoptimizer, MIT)
- `tools/build_map.py`: mengolah data peta mentah menjadi `data/` (tambahkan `pulau` di akhir perintah untuk Kepulauan Seribu)

## Sumber dan lisensi
- Data peta: Overture Maps Foundation 2026-12-16; © OpenStreetMap contributors (ODbL); Google Open Buildings; Microsoft ML Buildings Data OpenStreetMap berlisensi ODbL.
- three.js (MIT), earcut (ISC), Jolt Physics untuk JavaScript 1.1.2 (MIT), recast-navigation 0.44.0 (MIT), Effekseer WebGL 1.70 (MIT); lisensi lengkap di `vendor/`. Efek di `aset/efek/` dibuat sendiri. Campuran permukaan tanah meniru teknik Terrain3D, tanpa memakai kodenya. Kendaraan, perabot, gedung, suara, dan musik dibuat dengan kode.
- Model orang, baju, dan rambut (`data/orang.bin`, `aset/o_*.webp`): MakeHuman dan paket komunitasnya (Data Collection AB, Joel Palmius, Jonas Hauquier, Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront, wdg), CC0 1.0; sudah diubah dan disederhanakan.
- Peta detail permukaan (`aset/detail.webp`): diolah dari foto Poly Haven (rock_05, sandstone_cracks, aerial_grass_rock, forrest_ground_03, bark_brown_02, brown_planks_04), CC0 1.0.
- Nama toko, tokoh, dan cerita adalah rekaan. Bangunan mengikuti denah dan perkiraan tinggi dari peta, sedangkan tampak depannya dibuat otomatis.

## Percakapan

`src/otak.js` memahami kalimat pemain dan menjawab di perangkat pemain, tanpa internet. `src/cakap.js` mengurus tampilannya. Bila halaman dibuka di Claude dan pemain mengizinkan, jawaban dibuat Claude memakai jatah pemain; bila tidak tersedia, otak lokal yang menjawab.
