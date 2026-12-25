import re
S=['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas']
def sebut(n):
    if n<12:return S[n]
    if n<20:return S[n-10]+' belas'
    if n<100:return S[n//10]+' puluh'+(' '+S[n%10] if n%10 else '')
    if n<200:return 'seratus'+(' '+sebut(n-100) if n>100 else '')
    if n<1000:return S[n//100]+' ratus'+(' '+sebut(n%100) if n%100 else '')
    if n<2000:return 'seribu'+(' '+sebut(n-1000) if n>1000 else '')
    if n<10**6:return sebut(n//1000)+' ribu'+(' '+sebut(n%1000) if n%1000 else '')
    return sebut(n//10**6)+' juta'+(' '+sebut(n%10**6) if n%10**6 else '')
def ucapkan(t):
    t=t.replace('@Rp','@ Rp').replace('@','').replace('%',' persen')
    t=re.sub(r'(\d{1,2})\.(\d{2})(?!\d)',lambda m:sebut(int(m[1]))+(' '+sebut(int(m[2])) if int(m[2]) else ''),t)
    t=re.sub(r'\d{1,3}(?:\.\d{3})+|\d+',lambda m:sebut(int(m[0].replace('.',''))),t.replace('Rp',''))
    return re.sub(r'\s+',' ',t).strip()
if __name__=='__main__':print(ucapkan('Ibu-ibu beli mi instan 3 bungkus @Rp3.500, bayar Rp20.000.'),'|',ucapkan('Umur 49, jam 15.30, 24 jam.'))
