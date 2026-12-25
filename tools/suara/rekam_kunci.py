import re
def kunci(s):return re.sub(r'[^\w]+',' ',s.lower().replace('_',' ')).strip()
def fnv(s):
    h=2166136261
    for c in s.encode('utf-8'):h=((h^c)*16777619)&0xffffffff
    return h
