"""Download official Lex.uz HTML snapshots. Do not mark an unverified parse as exact."""
import json, pathlib, re, time, urllib.request, urllib.parse, datetime, hashlib
from html.parser import HTMLParser
from bs4 import BeautifulSoup
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCES=json.loads((ROOT/'scripts/law-sources.json').read_text())
OUT=ROOT/'books'
OUT.mkdir(exist_ok=True)
def normal(s):
    return re.sub(r"[^a-z0-9 ]","",s.lower().replace("ʻ","").replace("ʼ","").replace("‘","").replace("’","").replace("'",""))
def get(url):
    if not re.fullmatch(r'https://lex\.uz/uz/docs/-\d+',url): raise ValueError("invalid source")
    req=urllib.request.Request(url,headers={"User-Agent":"OsonHuquq educational law reader/1.5","Accept-Language":"uz-Latn,uz;q=0.9"})
    with urllib.request.urlopen(req,timeout=40) as resp:
        if urllib.parse.urlparse(resp.geturl()).hostname not in ("lex.uz","www.lex.uz"): raise ValueError("unexpected host")
        raw=resp.read(20_000_001)
        if len(raw)>20_000_000: raise ValueError("oversized document")
    return raw
def extract(raw,title):
    soup=BeautifulSoup(raw,'html.parser')
    # Find the document content, not the navigation or duplicate table of contents.
    candidates=soup.select('#divDocument, #document, .DOC_TEXT, .doc-body, .document-body, .document-content')
    def count(n): return len(n.select('.ACT_TEXT,.CLAUSE_DEFAULT,.CLAUSE_TITLE'))
    if not candidates:
        # Select the closest container holding the actual legal paragraph nodes.
        nodes=soup.select('.ACT_TEXT,.CLAUSE_DEFAULT,.CLAUSE_TITLE')
        if not nodes: raise ValueError("Lex.uz content structure unrecognized")
        for parent in nodes[0].parents:
            if parent.name not in ('body','html','[document]') and count(parent)>=len(nodes)*.9:
                candidates.append(parent);break
    if not candidates: raise ValueError("no document container")
    doc=max(candidates,key=count)
    doc_title=soup.title.get_text(" ",strip=True) if soup.title else ""
    if normal(title) not in normal(doc_title) and normal(title) not in normal(doc.get_text(" ",strip=True)[:1500]):
        raise ValueError("document title mismatch")
    for el in doc.select('script,style,button,input,svg,img,.CHANGES_ORIGINS,.COMMENT,.COMMENT_TEXT,.OKOZ,.TSZ,.nav,.toc,[hidden]'):
        el.decompose()
    # Use leaf legal text blocks; keep their original order and punctuation. Preserve superscripts inline.
    selectors='.ACT_TEXT,.CLAUSE_DEFAULT,.CLAUSE_TITLE,.ACT_TITLE,.SECTION,.CHAPTER,.PART,.ACT_SECTION,.ACT_CHAPTER,.ACT_PART,.ACT_SUBTITLE,.ACT_HEADER,.ACT_PREAMBLE,.ACT_AUTHOR,.ACT_DATE,.ACT_NUMBER,.ACT_PLACE,.ACT_SIGNATURE'
    selected=doc.select(selectors)
    blocks=[]
    for el in selected:
        if el.select_one(selectors): continue
        for br in el.find_all('br'): br.replace_with('\n')
        text=el.get_text('',strip=False).strip()
        if not text: continue
        cl=' '.join(el.get('class',[])).upper()
        if re.match(r'^\s*\d+(?:\s*[\^¹²³⁴⁵⁶⁷⁸⁹⁰]?\d*)?\s*[-–‑]\s*modda\b',text,re.I) or 'CLAUSE_TITLE' in cl: kind='article'
        elif re.search(r'\b(BOB|BO.LIM|QISM|FASL)\b',text,re.I) and len(text)<250: kind='chapter'
        elif 'TITLE' in cl or 'HEADER' in cl: kind='title'
        else: kind='p'
        blocks.append({'type':kind,'text':text})
    arts=sum(b['type']=='article' for b in blocks)
    if arts<2 or len(blocks)<arts*1.5: raise ValueError("incomplete article structure")
    # Refuse automatic publication of unknown table/attachment layouts.
    if doc.find('table'): raise ValueError("tables require manual verification")
    return blocks,arts
def main():
    status=[]
    for src in SOURCES:
        try:
            blocks=[];count=0;hashes=[]
            for url in src['urls']:
                raw=get(url);b,n=extract(raw,src['title']);blocks.extend(b);count+=n;hashes.append(hashlib.sha256(raw).hexdigest());time.sleep(2)
            # This is an extracted snapshot, NOT an independently checked verbatim edition.
            result={'source':src['urls'][0],'sources':src['urls'],'fetchedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'blocks':blocks,'articleCount':count,'sha256':hashes,'verification':'automatic extraction; compare with official source'}
            (OUT/(src['id']+'.json')).write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
            status.append({'id':src['id'],'status':'extracted','articles':count})
        except Exception as e:
            status.append({'id':src['id'],'status':'not imported','reason':str(e)})
        print(status[-1],flush=True)
    (OUT/'import-status.json').write_text(json.dumps(status,ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':main()
