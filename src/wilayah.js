// Wilayah: 44 kecamatan Jakarta dalam 5 kota administrasi dan 1 kabupaten, tempat khasnya, serta kapal ke Kepulauan Seribu.
const {hypot,round,min}=Math;
export const KOTA=[
 ['Jakarta Pusat',['Gambir','Sawah Besar','Kemayoran','Senen','Cempaka Putih','Menteng','Tanah Abang','Johar Baru']],
 ['Jakarta Utara',['Penjaringan','Pademangan','Tanjung Priok','Koja','Kelapa Gading','Cilincing']],
 ['Jakarta Barat',['Cengkareng','Grogol Petamburan','Taman Sari','Tambora','Kebon Jeruk','Kalideres','Palmerah','Kembangan']],
 ['Jakarta Selatan',['Tebet','Setiabudi','Mampang Prapatan','Pasar Minggu','Kebayoran Lama','Cilandak','Kebayoran Baru','Pancoran','Jagakarsa','Pesanggrahan']],
 ['Jakarta Timur',['Matraman','Pulo Gadung','Jatinegara','Duren Sawit','Kramat Jati','Makasar','Pasar Rebo','Ciracas','Cipayung','Cakung']],
 ['Kepulauan Seribu',['Kepulauan Seribu Utara','Kepulauan Seribu Selatan']]];
const LAMA={'Monas':'Gambir','Bundaran HI':'Menteng','Masjid Istiqlal':'Sawah Besar','Gereja Katedral':'Sawah Besar','Stadion GBK':'Tanah Abang','Kota Tua':'Taman Sari','Gedung DPR/MPR':'Tanah Abang','Patung Pancoran':'Pancoran','JIS':'Tanjung Priok','Blok M Square':'Kebayoran Baru'};
// satu kalimat tentang tiap kecamatan
export const CIRI={'Gambir':'Monas dan kantor-kantor negara','Sawah Besar':'Pasar Baru, Istiqlal, dan Katedral','Kemayoran':'Bekas bandara, tempat pekan raya tiap tahun','Senen':'Stasiun tempat para perantau turun','Cempaka Putih':'Rumah lama, pasar, dan jalan layang','Menteng':'Taman rindang dan rumah-rumah tua','Tanah Abang':'Pasar kain terbesar dan stasiunnya','Johar Baru':'Permukiman padat, gang rapat, lapangan ramai',
 'Penjaringan':'Pinisi Sunda Kelapa dan kampung nelayan','Pademangan':'Pantai Ancol dan angin laut','Tanjung Priok':'Pelabuhan, stasiun tua, dan truk kontainer','Koja':'Masjid Raya Islamic Centre','Kelapa Gading':'Ruko, kuliner, dan kereta ringan','Cilincing':'Rumah Si Pitung di tepi laut',
 'Cengkareng':'Pasar, stasiun, dan kampung padat','Grogol Petamburan':'Kampus dan Taman Cattleya','Taman Sari':'Glodok, kelenteng, dan Kota Tua','Tambora':'Kecamatan terpadat, konveksi, masjid tua Angke','Kebon Jeruk':'Perumahan dan taman warga','Kalideres':'Terminal bus antarkota dan Masjid Raya','Palmerah':'Museum Tekstil dan rumah sakit','Kembangan':'Hutan Kota Srengseng',
 'Tebet':'Eco Park, kedai, dan distro','Setiabudi':'Menara kantor dan Museum Satria Mandala','Mampang Prapatan':'Jalur macet yang tidak pernah tidur','Pasar Minggu':'Buah, kereta, dan Ragunan','Kebayoran Lama':'Pasar dan stasiun komuter','Cilandak':'Ujung selatan MRT','Kebayoran Baru':'Blok M, tempat ceritamu dimulai','Pancoran':'Patung Dirgantara di atas simpang','Jagakarsa':'Kampung Betawi di tepi Setu Babakan','Pesanggrahan':'Rumah tenang di pinggir kali',
 'Matraman':'Pasar Pramuka dan jalur kereta','Pulo Gadung':'Velodrome dan kawasan industri','Jatinegara':'Stasiun tua dan pasar batu akik','Duren Sawit':'Jalur sepeda Banjir Kanal Timur','Kramat Jati':'Pasar Induk, hidup sejak tengah malam','Makasar':'Bandara Halim dan kereta cepat','Pasar Rebo':'Rumah sakit dan perumahan prajurit','Ciracas':'Terminal Kampung Rambutan','Cipayung':'Taman Mini dan Keong Emas','Cakung':'Terminal Pulo Gebang dan pabrik',
 'Kepulauan Seribu Utara':'Pulau Pramuka, Panggang, Kelapa, Harapan','Kepulauan Seribu Selatan':'Pulau Tidung, Pari, Untung Jawa'};
export const diPulau=(x,z)=>z<-16600;
export const KAPAL={ongkos:80000,jam:2.5};
export const rapikan=info=>{for(const l of info.landmarks)l.k||=LAMA[l.n];return info};
export class Wilayah{ constructor(c){ this.c=c }
  beda(x,z){ const {P}=this.c;return diPulau(P.x,P.z)!==diPulau(x,z) }
  // ongkos perjalanan langsung ke satu titik
  biaya(x,z){ const {P}=this.c,u=P.uang,b=this.beda(x,z)?KAPAL.ongkos:10000+round(hypot(x-P.x,z-P.z)/1000)*2000; return {b:min(u,b),kapal:this.beda(x,z),kurang:u<b} }
  utama(n){ const L=this.c.info().landmarks.filter(l=>l.k===n); return L.find(l=>l.b)||L[0] }
  semua(){ const I=this.c.info(),{P}=this.c; return KOTA.map(([k,L])=>[k,L.map(n=>{const q=I.kec.find(e=>e.n===n),l=this.utama(n),t=l||q; return{n,l,x:t.x,z:t.z,d:hypot(t.x-P.x,t.z-P.z)}})]) }
  kunjungi(n){ const S=this.c.DT.diri;S.kec||={};if(!n||S.kec[n])return 0;S.kec[n]=S.hari||1;return Object.keys(S.kec).length }
  jumlah(){ return Object.keys(this.c.DT.diri.kec||{}).length }
  dekat(){ const {P}=this.c,I=this.c.info();let b=1e9,r=null;for(const l of I.landmarks){const d=hypot(l.x-P.x,l.z-P.z);if(l.k&&d<l.r+60&&d<b){b=d;r=l.k}}return r } }
