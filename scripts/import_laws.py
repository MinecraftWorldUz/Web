import json, pathlib, re, urllib.request, urllib.parse, datetime, hashlib, subprocess, tempfile, unicodedata, time
from concurrent.futures import ThreadPoolExecutor
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCES=json.loads((ROOT/'scripts/law-sources.json').read_text())
OUT=ROOT/'books'; OUT.mkdir(exist_ok=True)
def normal(s):
    s=unicodedata.normalize('NFKC',s).casefold()
    s=re.sub(r"['ʻʼ‘’]",'',s)
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
def fetch(url):
    if not re.fullmatch(r'https://lex\.uz/uz/docs/-\d+\?type=pdf',url): raise ValueError('unexpected URL')
    req=urllib.request.Request(url,headers={'User-Agent':'OsonHuquq educational reader 1.6','Accept-Language':'uz-Latn,uz;q=0.9','Accept':'application/pdf'})
    with urllib.request.urlopen(req,timeout=35) as resp:
        if urllib.parse.urlparse(resp.geturl()).hostname not in ('lex.uz','www.lex.uz'): raise ValueError('unexpected redirect')
        raw=resp.read(35000001)
        if len(raw)>35000000: raise ValueError('source too large')
        return raw
ARTICLE=re.compile(r'^\s*\d+(?:[¹²³⁴⁵⁶⁷⁸⁹⁰]+|\s+\d+|\^\d+)?\s*[-–‑]?\s*modda\b',re.I)
CHAPTER=re.compile(r'^\s*(?:[IVXLCDM]+|\d+)\s*[-–‑.]?\s*(?:bob|bo.lim|qism|fasl)\b',re.I)
def kind(t):
    if ARTICLE.match(t):return 'article'
    if CHAPTER.match(t):return 'chapter'
    return 'p'
def pdf_extract(raw):
    with tempfile.TemporaryDirectory() as td:
        p=pathlib.Path(td)/'source.pdf';p.write_bytes(raw)
        result=subprocess.run(['pdftotext','-enc','UTF-8','-nopgbrk',str(p),'-'],check=True,capture_output=True,timeout=90)
    return result.stdout.decode('utf-8')
def pdf_blocks(text):
    blocks=[];cur=[]
    def flush():
        if cur:blocks.append({'type':kind(cur[0]),'text':'\n'.join(cur)});cur.clear()
    for line in text.splitlines():
        if not line.strip():flush();continue
        if ARTICLE.match(line) or CHAPTER.match(line):flush()
        cur.append(line)
    flush()
    return blocks
def import_one(src):
    staged=[];blocks=[];pdfs=[];hashes=[];total=0
    try:
        for i,url in enumerate(src['urls']):
            raw=fetch(url+'?type=pdf')
            if not raw.startswith(b'%PDF-'):raise ValueError('Lex.uz export did not return PDF')
            name=src['id']+'-'+str(i+1)+'.pdf'
            text=pdf_extract(raw)
            if normal(src['match']) not in normal(text[:18000]):raise ValueError('document title not confirmed')
            if len(text.strip())<400 or '\ufffd' in text:raise ValueError('PDF text extraction incomplete or encoding invalid')
            b=pdf_blocks(text)
            if len(b)<3:raise ValueError('insufficient extracted text')
            staged.append((name,raw));pdfs.append('books/'+name);hashes.append(hashlib.sha256(raw).hexdigest())
            blocks.extend(b);total+=sum(x['type']=='article' for x in b)
            time.sleep(1)
        for name,raw in staged:(OUT/name).write_bytes(raw)
        record={'source':src['urls'][0],'sources':src['urls'],'fetchedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'blocks':blocks,'pdfs':pdfs,'articleCount':total,'sha256':hashes,'verification':'original PDF; automated extraction not certified verbatim'}
        (OUT/(src['id']+'.json')).write_text(json.dumps(record,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        return {'id':src['id'],'status':'PDF archived; text extracted','articles':total,'parts':len(pdfs)}
    except Exception as e:return {'id':src['id'],'status':'not imported','reason':str(e)}
def main():
    with ThreadPoolExecutor(max_workers=3) as pool:status=list(pool.map(import_one,SOURCES))
    for row in status:print(row,flush=True)
    (OUT/'import-status.json').write_text(json.dumps(status,ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':main()
