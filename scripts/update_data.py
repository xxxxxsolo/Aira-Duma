#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Fetch a verified snapshot for Aira from public legal and parliamentary sources."""
import csv, datetime as dt, html, io, json, re, sys, urllib.parse, urllib.request, zipfile
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "aira-data.json"
TODAY = dt.date.today()
CUTOFF = TODAY - dt.timedelta(days=730)
PRAVO_HTTP = "http://publication.pravo.gov.ru"
PRAVO_HTTPS = "https://publication.pravo.gov.ru"
DUMA_DATA = "https://www.dumaboard.online/data"
DUMA_BASE = "https://www.dumaboard.online"
UA = "AiraDataBot/0.4 (+https://github.com/xxxxxsolo/Aira-Duma)"

CORE = [
 ("constitution","Конституция Российской Федерации","Конституция"),
 ("civil-code","Гражданский кодекс Российской Федерации","Кодекс"),
 ("criminal-code","Уголовный кодекс Российской Федерации","Кодекс"),
 ("labor-code","Трудовой кодекс Российской Федерации","Кодекс"),
 ("tax-code","Налоговый кодекс Российской Федерации","Кодекс"),
 ("family-code","Семейный кодекс Российской Федерации","Кодекс"),
 ("housing-code","Жилищный кодекс Российской Федерации","Кодекс"),
 ("land-code","Земельный кодекс Российской Федерации","Кодекс"),
 ("admin-code","Кодекс Российской Федерации об административных правонарушениях","Кодекс"),
 ("budget-code","Бюджетный кодекс Российской Федерации","Кодекс")
]

def log(text):
 print("[Aira] " + str(text), flush=True)

def get_bytes(url, timeout=50):
 req = urllib.request.Request(url, headers={"User-Agent":UA,"Accept":"application/json,text/html,application/zip,application/xml,*/*"})
 with urllib.request.urlopen(req, timeout=timeout) as response:
  return response.read()

def fetch_pravo(url):
 errors=[]
 candidates=[url]
 if url.startswith(PRAVO_HTTP): candidates.append(url.replace(PRAVO_HTTP,PRAVO_HTTPS,1))
 for candidate in dict.fromkeys(candidates):
  try: return json.loads(get_bytes(candidate).decode("utf-8-sig","replace"))
  except Exception as exc: errors.append(str(exc)[:160])
 raise RuntimeError("; ".join(errors))

def norm(x):
 return re.sub(r"[^a-zа-я0-9]+","",str(x or "").lower().replace("ё","е"))

def val(row,*keys,default=""):
 if not isinstance(row,dict): return default
 m={norm(k):v for k,v in row.items()}
 for key in keys:
  v=m.get(norm(key))
  if v is not None and str(v).strip(): return str(v).strip()
 return default

def parsedate(x):
 s=str(x or "").strip()
 if not s: return None
 try: return dt.datetime.fromisoformat(s.replace("Z","+00:00")[:32]).date()
 except Exception: pass
 for fmt in ("%d.%m.%Y","%Y-%m-%d","%d-%m-%Y","%Y/%m/%d"):
  try: return dt.datetime.strptime(s[:10],fmt).date()
  except Exception: pass
 m=re.search(r"(\d{2})\.(\d{2})\.(\d{4})",s)
 if m:
  try: return dt.date(int(m.group(3)),int(m.group(2)),int(m.group(1)))
  except Exception: pass
 return None

def iso(x):
 d=parsedate(x)
 return d.isoformat() if d else ""

def epoch(x):
 d=parsedate(x) or TODAY
 return int(dt.datetime(d.year,d.month,d.day,tzinfo=dt.timezone.utc).timestamp()*1000)

def api_items(p):
 if isinstance(p,list): return [x for x in p if isinstance(x,dict)]
 if isinstance(p,dict):
  for key in ("items","Items","documents","Documents","data","Data","result","Result"):
   v=p.get(key)
   if isinstance(v,list): return [x for x in v if isinstance(x,dict)]
   if isinstance(v,dict):
    got=api_items(v)
    if got: return got
 return []

def classify(title):
 t=title.lower().replace("ё","е")
 if "федеральный конституционный закон" in t: return ("Федеральный конституционный закон","Федеральные законы")
 if "федеральный закон" in t: return ("Федеральный закон","Федеральные законы")
 if "указ президента" in t: return ("Указ Президента","Указы Президента")
 if "постановление правительства" in t: return ("Постановление Правительства","Постановления Правительства")
 return None


def extract_subject(title):
 text=re.sub(r"\s+"," ",str(title or "")).strip()
 match=re.search(r'["«](.+)["»]',text)
 if match:
  return match.group(1).strip().strip('"«» ')[:900]
 return text[:900]

def describe_subject(subject,kind):
 s=re.sub(r"\s+"," ",str(subject or "")).strip().rstrip(".")
 if not s:
  return "Краткое описание отсутствует: официальный заголовок не содержит отдельного предмета."
 lower=s.lower()
 rules=[
  ("о внесении изменений в ","Акт вносит изменения в "),
  ("об изменении ","Акт изменяет "),
  ("о признании утратившими силу ","Акт признаёт утратившими силу "),
  ("об утверждении ","Акт посвящён утверждению "),
  ("о утверждении ","Акт посвящён утверждению "),
  ("об установлении ","Акт устанавливает "),
  ("о установлении ","Акт устанавливает "),
  ("об определении ","Акт определяет "),
  ("о назначении ","Акт посвящён назначению "),
  ("о присвоении ","Акт посвящён присвоению "),
  ("о создании ","Акт посвящён созданию "),
  ("об образовании ","Акт посвящён образованию "),
  ("о проведении ","Акт посвящён проведению "),
  ("о мерах ","Акт посвящён мерам "),
 ]
 for prefix,description in rules:
  if lower.startswith(prefix):
   return (description+s[len(prefix):].strip().rstrip(".")+".")[:1100]
 return ("По официальному названию акт посвящён следующему вопросу: "+s+".")[:1100]

def infer_scope(subject):
 s=str(subject or "").lower().replace("ё","е")
 checks=[
  (("труд","работник","работодател","рабочего времени","заработн"),"Труд и занятость"),
  (("налог","налогоплатель","сборов"),"Налоги и сборы"),
  (("бюджет","казнач","межбюджет"),"Бюджет и государственные финансы"),
  (("образован","обучающ","образователь"),"Образование"),
  (("медицин","здравоохран","лекарств","санитар"),"Здравоохранение"),
  (("транспорт","автомобил","дорожн","железнодорож","авиац"),"Транспорт"),
  (("жилищ","жилого помещ","коммуналь"),"Жильё и ЖКХ"),
  (("земель","земельного участка","сельскохозяйствен"),"Земельные отношения"),
  (("персональных данных","персональн","информационн","цифров"),"Информация и цифровая сфера"),
  (("закуп","электронной площад","контрактной систем"),"Государственные закупки"),
  (("гражданск","договор","собственност","обязательств"),"Гражданские и имущественные отношения"),
  (("уголов","преступлен","наказан","административн"),"Ответственность и правонарушения"),
  (("миграц","иностранных граждан","гражданств"),"Миграция и гражданство"),
  (("государственн","госслуж","должност","назначени","комисси"),"Государственное управление и служба"),
  (("пенси","социальн","пособ","инвалид"),"Социальная политика"),
  (("экологи","природ","лес","водн"),"Природные ресурсы и экология"),
 ]
 found=[label for needles,label in checks if any(n in s for n in needles)]
 return found[:4] or ["Предмет определяется официальным названием; подробности — в тексте акта"]

def expected_issuer(kind):
 return {
  "Федеральный закон":"Федеральное Собрание Российской Федерации; закон подписывается Президентом РФ",
  "Федеральный конституционный закон":"Федеральное Собрание Российской Федерации; закон подписывается Президентом РФ",
  "Указ Президента":"Президент Российской Федерации",
  "Постановление Правительства":"Правительство Российской Федерации"
 }.get(kind,"См. официальную карточку документа")

def normalize_act(row):
 title=val(row,"complexName","title","name","documentName","DocumentName")
 typ=classify(title)
 if not title or not typ: return None
 eo=val(row,"eoNumber","EoNumber","numberOfPublication")
 number=val(row,"number","DocumentNumber")
 docdate=iso(val(row,"documentDate","DocumentDate","signDate"))
 pubdate=iso(val(row,"publishDateShort","publishDate","PublishDate"))
 if not pubdate and len(eo)>=12 and eo[4:12].isdigit():
  try: pubdate=dt.datetime.strptime(eo[4:12],"%Y%m%d").date().isoformat()
  except Exception: pass
 def positive(*names):
  try: return int(val(row,*names,default="0"))>0
  except Exception: return False
 def text_value(*names):
  return val(row,*names,default="")
 subject=extract_subject(title)
 pages=text_value("pagesCount","PagesCount")
 minjust_no=text_value("jdRegNumber","JdRegNumber")
 minjust_date=iso(text_value("jdRegDate","JdRegDate"))
 pdf_length=text_value("pdfFileLength","PdfFileLength")
 zip_length=text_value("zipFileLength","ZipFileLength")
 encoded=urllib.parse.quote(eo)
 summary=describe_subject(subject,typ[0])
 scope=infer_scope(subject)
 characteristics={
  "Вид документа":typ[0],
  "Издавший орган":expected_issuer(typ[0]),
  "Номер документа":number or "Не указан в карточке",
  "Дата подписания":docdate or "Не указана",
  "Дата официального опубликования":pubdate or "Не указана",
  "Номер электронного опубликования":eo or "Не указан",
  "Количество страниц":pages or "Нет данных",
  "Регистрация в Минюсте":(minjust_no+(" от "+minjust_date if minjust_date else "")) if minjust_no else "Сведения не указаны",
  "Файл официального текста":"PDF доступен" if positive("pdfFileLength","PdfFileLength") else ("ZIP доступен" if positive("zipFileLength","ZipFileLength") else "Файл не указан в метаданных")
 }
 return {
  "id":"pravo-"+(eo or re.sub(r"\W+","-",title.lower())[:70]),
  "eoNumber":eo,"title":title,"subject":subject,"type":typ[0],"category":typ[1],"number":number,
  "documentDate":docdate,"publishedAt":pubdate,
  "shortDescription":summary,"description":summary,"summaryBasis":"official_title",
  "summaryNotice":"Краткое описание составлено по официальному наименованию акта и не заменяет изучение полного текста.",
  "scopeTags":scope,"characteristics":characteristics,"issuingAuthority":expected_issuer(typ[0]),
  "pagesCount":pages,"minjustRegistrationNumber":minjust_no,"minjustRegistrationDate":minjust_date,
  "pdfFileLength":pdf_length,"zipFileLength":zip_length,
  "officialUrl":PRAVO_HTTPS+"/Document/View/"+encoded if eo else PRAVO_HTTPS,
  "pdfUrl":PRAVO_HTTPS+"/File/Pdf?eoNumber="+encoded if eo and positive("pdfFileLength","PdfFileLength") else "",
  "textDownloadUrl":PRAVO_HTTPS+"/File/Zip?eoNumber="+encoded if eo and positive("zipFileLength","ZipFileLength") else "",
  "textAvailable":bool(positive("pdfFileLength","PdfFileLength") or positive("zipFileLength","ZipFileLength")),
  "sourceName":"Официальный интернет-портал правовой информации","sourceType":"official"
 }


def fetch_legal():
 found={}
 diagnostics=[]
 # API supports PageSize and Index pagination. The collector does not send guessed filters.
 for index in range(1,7):
  url=PRAVO_HTTP+"/api/Documents?"+urllib.parse.urlencode({"PageSize":200,"Index":index})
  try:
   payload=fetch_pravo(url)
   rows=api_items(payload)
   if index==1 and not rows: raise RuntimeError("пустой список документов")
   for row in rows:
    act=normalize_act(row)
    day=parsedate(act.get("publishedAt")) if act else None
    if act and day and day>=CUTOFF: found[act["id"]]=act
   try: pages=int(payload.get("pagesTotalCount",0)) if isinstance(payload,dict) else 0
   except Exception: pages=0
   if not rows or (pages and index>=pages) or len(rows)<200: break
  except Exception as exc:
   diagnostics.append("Страница "+str(index)+": "+str(exc)[:180])
   break
 # Search core codes separately because their latest editions may be older than two years.
 for _,name,_ in CORE:
  try:
   p=fetch_pravo(PRAVO_HTTP+"/api/Documents?"+urllib.parse.urlencode({"Name":name,"PageSize":30,"Index":1}))
   for row in api_items(p):
    act=normalize_act(row)
    if act: found[act["id"]]=act
  except Exception as exc:
   diagnostics.append("Поиск "+name+": "+str(exc)[:90])
 result=sorted(found.values(),key=lambda x:x.get("publishedAt",""),reverse=True)
 return result,{"ok":bool(result),"count":len(result),"diagnostics":diagnostics[:8]}

def core_catalog():
 descriptions={
  "constitution":("Основы конституционного строя, права и свободы человека и гражданина, федеративное устройство и система органов государственной власти.",["Конституционный строй","Права и свободы","Государственная власть","Федеративное устройство"]),
  "civil-code":("Регулирует гражданские и имущественные отношения: участников гражданского оборота, сделки, собственность, обязательства, договоры, наследование и другие гражданские права.",["Гражданские права","Собственность","Договоры","Обязательства","Наследование"]),
  "criminal-code":("Определяет основания и принципы уголовной ответственности, категории преступлений, виды наказаний и условия освобождения от ответственности.",["Преступления","Уголовная ответственность","Наказания","Освобождение от ответственности"]),
  "labor-code":("Регулирует трудовые отношения: заключение и прекращение трудового договора, рабочее время и отдых, оплату труда, гарантии, охрану труда и права работников и работодателей.",["Трудовой договор","Рабочее время","Отдых","Оплата труда","Гарантии"]),
  "tax-code":("Устанавливает общие правила налогообложения, права и обязанности участников налоговых отношений, порядок исчисления и уплаты налогов и сборов, налоговый контроль и ответственность.",["Налоги и сборы","Налогоплательщики","Налоговый контроль","Налоговое администрирование"]),
  "family-code":("Регулирует семейные отношения: заключение и прекращение брака, права и обязанности супругов, родителей и детей, алиментные обязательства и формы устройства детей.",["Брак","Супруги","Родители и дети","Алименты","Устройство детей"]),
  "housing-code":("Регулирует жилищные отношения: возникновение и осуществление прав на жилые помещения, пользование жильём, управление многоквартирными домами и предоставление жилищно-коммунальных услуг.",["Жильё","Пользование помещениями","Многоквартирные дома","ЖКХ"]),
  "land-code":("Определяет правила использования и охраны земель, категории земель, права на земельные участки и порядок предоставления и оборота земли.",["Земельные участки","Использование земли","Охрана земель","Оборот земли"]),
  "admin-code":("Устанавливает основания административной ответственности, виды административных правонарушений, наказания и порядок производства по таким делам.",["Административные правонарушения","Наказания","Производство по делам"]),
  "budget-code":("Регулирует бюджетные отношения: составление, рассмотрение, утверждение и исполнение бюджетов, межбюджетные отношения и бюджетный контроль.",["Бюджетный процесс","Исполнение бюджета","Межбюджетные отношения","Контроль"])
 }
 result=[]
 for key,name,kind in CORE:
  summary,tags=descriptions.get(key,("Предмет регулирования определяется полным текстом кодекса.",[]))
  result.append({
   "id":key,"title":name,"type":kind,
   "category":"Кодексы" if kind=="Кодекс" else "Конституция",
   "description":summary,"shortDescription":summary,"subject":summary,
   "summaryBasis":"general_document_description",
   "summaryNotice":"Справочное описание предмета документа. Для применения нормы проверяйте действующую официальную редакцию.",
   "scopeTags":tags,
   "characteristics":{"Вид документа":kind,"Статус текста":"Официальную редакцию следует открыть на портале правовой информации","Предмет регулирования":summary},
   "officialUrl":PRAVO_HTTPS,"catalogOnly":True
  })
 return result

def parse_csv(zf,name):
 matches=[n for n in zf.namelist() if n.lower().endswith("/"+name.lower()) or n.lower()==name.lower()]
 if not matches: return []
 text=zf.read(matches[0]).decode("utf-8-sig","replace")
 return list(csv.DictReader(io.StringIO(text)))

def dump_url_from_page(page):
 anchors=re.findall(r"""<a\b[^>]*href=["']([^"']+)["'][^>]*>(.*?)</a>""",page,re.I|re.S)
 links=[]
 for href,label in anchors:
  href=html.unescape(href.strip())
  label=re.sub(r"<[^>]+>"," ",html.unescape(label))
  if ".zip" in href.lower() or "zip" in label.lower() or "дамп" in label.lower():
   url=urllib.parse.urljoin(DUMA_BASE,href)
   if url.startswith(DUMA_BASE+"/"): links.append(url)
 if not links:
  links=re.findall(r"""https?://(?:www\.)?dumaboard\.online/[^"'<>\s]+\.zip(?:\?[^"'<>\s]*)?""",page,re.I)
 if not links: raise RuntimeError("На странице Dumaboard не найдена ссылка ZIP-выгрузки")
 return links[0]

def display_name(row):
 full=val(row,"full_name","fio","name")
 if full: return full
 return " ".join(x for x in [val(row,"surname","last_name"),val(row,"first_name","given_name"),val(row,"patronymic","middle_name")] if x).strip()

def choice_key(x):
 v=str(x or "").lower().replace("ё","е").strip()
 if v in ("за","yes","for","1","support","aye"): return "for"
 if v in ("против","no","against","-1"): return "against"
 if "воздерж" in v or v in ("abstain","neutral","0"): return "abstain"
 if "не голос" in v or "не участв" in v or v in ("not_voted","not voted","absent"): return "notVoted"
 return "unknown"

def make_duma():
 page=get_bytes(DUMA_DATA).decode("utf-8","replace")
 dump_url=dump_url_from_page(page)
 log("Скачиваю независимую машиночитаемую выгрузку: "+dump_url)
 zf=zipfile.ZipFile(io.BytesIO(get_bytes(dump_url,timeout=100)))
 if not any(Path(n).name.lower()=="meetings.csv" for n in zf.namelist()):
  raise RuntimeError("В ZIP нет meetings.csv")
 mt=parse_csv(zf,"meetings.csv")
 sp=parse_csv(zf,"speeches.csv")
 vm=parse_csv(zf,"votes.csv")
 vr=parse_csv(zf,"vote_records.csv")
 br=parse_csv(zf,"bills.csv")
 be=parse_csv(zf,"bill_events.csv")
 deputies={val(x,"id","deputy_id"):x for x in parse_csv(zf,"deputies.csv") if val(x,"id","deputy_id")}
 mandates={val(x,"id","mandate_id"):x for x in parse_csv(zf,"mandates.csv") if val(x,"id","mandate_id")}
 mandate_deputy={k:val(v,"deputy_id","deputyId") for k,v in mandates.items()}
 factions={val(x,"id","faction_id"):val(x,"short_name","name","title",default="Фракция") for x in parse_csv(zf,"factions.csv")}
 memberships=defaultdict(list)
 for row in parse_csv(zf,"faction_memberships.csv"): memberships[val(row,"mandate_id","member_id")].append(row)
 def faction_for(mid,day):
  for row in memberships.get(str(mid),[]):
   start=parsedate(val(row,"valid_from","from_date","start_date"))
   end=parsedate(val(row,"valid_to","to_date","end_date"))
   if (not start or not day or start<=day) and (not end or not day or day<=end):
    fid=val(row,"faction_id","factionId")
    if fid: return factions.get(fid,val(row,"faction_name","faction"))
  return ""
 meeting_map={}
 meetings=[]
 for row in mt:
  mid=val(row,"id","meeting_id","meetingId")
  day=iso(val(row,"date","meeting_date","started_at","created_at"))
  d=parsedate(day)
  if not mid or not d or d<CUTOFF: continue
  transcript=val(row,"transcript_url","transcript","source_url","url")
  if transcript and not transcript.startswith("http"): transcript=urllib.parse.urljoin("https://transcript.duma.gov.ru/",transcript)
  obj={"id":mid,"title":val(row,"title","name","kind","meeting_type",default="Заседание Государственной Думы"),
   "date":day,"topics":val(row,"agenda","topics","description",default="Повестка не указана в выгрузке"),
   "transcriptUrl":transcript or "https://duma.gov.ru/","sourceUrl":transcript or "https://duma.gov.ru/",
   "sourceName":"Независимая выгрузка; ссылка на первичный материал Госдумы","sourceType":"aggregator","speeches":[],"votes":[]}
  meeting_map[mid]=obj; meetings.append(obj)
 speeches=[]
 for i,row in enumerate(sp):
  mid=val(row,"meeting_id","meetingId","session_id")
  if mid not in meeting_map: continue
  mandate=val(row,"mandate_id","mandateId","speaker_mandate_id")
  deputy_id=val(row,"deputy_id","deputyId") or mandate_deputy.get(mandate,"")
  speaker=val(row,"speaker_name","speaker","deputy_name") or display_name(deputies.get(deputy_id,{})) or "Выступающий не указан"
  item={"id":val(row,"id","speech_id",default=str(i)),"speaker":speaker,
   "faction":faction_for(mandate,parsedate(meeting_map[mid]["date"])) or val(row,"faction","faction_name"),
   "topic":val(row,"agenda_item","topic","subject"),
   "text":val(row,"summary","text","speech_text","transcript_text","content"),
   "sourceUrl":meeting_map[mid]["transcriptUrl"],"meetingId":mid}
  if item["text"] or speaker!="Выступающий не указан":
   speeches.append(item); meeting_map[mid]["speeches"].append(item)
 vote_meta={val(x,"id","vote_id","voteId"):x for x in vm if val(x,"id","vote_id","voteId")}
 grouped=defaultdict(list)
 for row in vr:
  vid=val(row,"vote_id","voteId","id_vote")
  if vid: grouped[vid].append(row)
 votes=[]
 for vid,rows in grouped.items():
  meta=vote_meta.get(vid,{})
  day=iso(val(meta,"date","vote_date","created_at"))
  mid=val(meta,"meeting_id","meetingId","session_id")
  if mid not in meeting_map and day:
   candidates=[x for x in meetings if x["date"]==day]
   if len(candidates)==1: mid=candidates[0]["id"]
  totals=Counter(); factions_count=defaultdict(Counter)
  for row in rows:
   mandate=val(row,"mandate_id","mandateId")
   key=choice_key(val(row,"choice","vote","result","value"))
   faction=val(row,"faction","faction_name") or faction_for(mandate,parsedate(day)) or "Фракция не определена"
   if key!="unknown": totals[key]+=1; factions_count[faction][key]+=1
  by_faction=[]
  for name,count in sorted(factions_count.items()):
   total=count["for"]+count["against"]+count["abstain"]
   by_faction.append({"name":name,"for":count["for"],"against":count["against"],"abstain":count["abstain"],"notVoted":count["notVoted"],"counted":total,
    "forPct":round(count["for"]*100/total,1) if total else None,
    "againstPct":round(count["against"]*100/total,1) if total else None,
    "abstainPct":round(count["abstain"]*100/total,1) if total else None})
  vote={"id":vid,"meetingId":mid,"date":day,"title":val(meta,"title","subject","bill_title","name",default="Поимённое голосование"),
   "for":totals["for"],"against":totals["against"],"abstain":totals["abstain"],"notVoted":totals["notVoted"],
   "recorded":sum(totals.values()),"factions":by_faction,
   "sourceUrl":val(meta,"source_url","url","vote_url",default="https://vote.duma.gov.ru/")}
  votes.append(vote)
  if mid in meeting_map: meeting_map[mid]["votes"].append(vote)
 bills=[]
 for row in br:
  title=val(row,"title","name","subject")
  if title:
   bills.append({"id":val(row,"id","bill_id","billId",default=title[:65]),"title":title,
    "number":val(row,"number","bill_number","registration_number"),"status":val(row,"status","stage","current_stage"),
    "date":iso(val(row,"date","introduced_at","created_at")),
    "sourceUrl":val(row,"source_url","url",default="https://sozd.duma.gov.ru/")})
 events=[]
 for i,row in enumerate(be):
  title=val(row,"title","event","stage","name","description")
  day=iso(val(row,"date","event_date","created_at"))
  if title and day:
   events.append({"id":val(row,"id","event_id",default="bill-event-"+str(i)),
    "billId":val(row,"bill_id","billId"),"title":title,"body":val(row,"description","summary","details"),
    "stage":val(row,"stage","event_type",default=title),"createdAt":epoch(day),
    "sourceUrl":val(row,"source_url","url",default="https://sozd.duma.gov.ru/"),"sourceType":"aggregator"})
 meetings.sort(key=lambda x:x["date"],reverse=True)
 votes.sort(key=lambda x:x.get("date",""),reverse=True)
 bills.sort(key=lambda x:x.get("date",""),reverse=True)
 events.sort(key=lambda x:x["createdAt"],reverse=True)
 return {"meetings":meetings[:500],"speeches":speeches[:5000],"votes":votes[:3000],"bills":bills[:1000],"events":events[:2000],
  "dumpUrl":dump_url,"counts":{"meetings":len(meetings),"speeches":len(speeches),"votes":len(votes),"bills":len(bills),"events":len(events)}}

def main():
 log("Получаю официальные публикации правовых актов…")
 try:
  laws,legal_status=fetch_legal()
  log("Официальный портал вернул "+str(len(laws))+" документов")
 except Exception as exc:
  laws=[]; legal_status={"ok":False,"count":0,"error":str(exc)[:260]}
  log("Официальный портал недоступен: "+str(exc)[:220])
 try:
  duma=make_duma()
  parliament_status={"ok":True,**duma["counts"],"dumpUrl":duma["dumpUrl"]}
  log("Парламентские данные: "+json.dumps(duma["counts"],ensure_ascii=False))
 except Exception as exc:
  duma={"meetings":[],"speeches":[],"votes":[],"bills":[],"events":[],"counts":{}}
  parliament_status={"ok":False,"error":str(exc)[:260]}
  log("Выгрузка заседаний не получена: "+str(exc)[:220])
 if not laws and not parliament_status["ok"]:
  log("Оба источника недоступны; прежний снимок оставлен без изменений.")
  return 2
 events=list(duma.get("events",[]))
 for law in laws:
  if law.get("publishedAt"):
   events.append({"id":"publication-"+law["id"],"title":"Опубликован нормативный акт","body":law["title"],
    "stage":"Официальное опубликование","createdAt":epoch(law["publishedAt"]),
    "sourceUrl":law["officialUrl"],"sourceName":law["sourceName"],"sourceType":"official","lawId":law["id"]})
 events.sort(key=lambda x:x["createdAt"],reverse=True)
 snapshot={
  "schemaVersion":4,"generatedAt":dt.datetime.now(dt.timezone.utc).isoformat(),
  "periodFrom":CUTOFF.isoformat(),"periodTo":TODAY.isoformat(),"catalog":core_catalog(),"laws":laws,
  "meetings":duma.get("meetings",[]),"speeches":duma.get("speeches",[]),"votes":duma.get("votes",[]),
  "bills":duma.get("bills",[]),"events":events,
  "sources":{"legalPortal":{"name":"Официальный интернет-портал правовой информации","url":PRAVO_HTTPS,"type":"official"},
   "duma":{"name":"Государственная Дума РФ","url":"https://duma.gov.ru/","type":"official"},
   "dumaboard":{"name":"Dumaboard — независимый агрегатор открытых данных","url":DUMA_DATA,"type":"aggregator"}},
  "sourceStatus":{"legalPortal":legal_status,"parliament":parliament_status},
  "counts":{"laws":len(laws),"catalog":len(CORE),"meetings":len(duma.get("meetings",[])),
   "speeches":len(duma.get("speeches",[])),"votes":len(duma.get("votes",[])),
   "bills":len(duma.get("bills",[])),"events":len(events)},
  "limitations":[
   "Карточки всех актов содержат краткое описание по официальному названию и проверяемые реквизиты. Полный постатейный разбор требует отдельного извлечения полного текста.",
   "Полный архив редакций требует сверки текстов изменяющих актов и точных периодов действия; дата публикации не подменяет дату вступления в силу.",
   "Заседания и поимённые голосования загружаются через независимую выгрузку Dumaboard с первичными ссылками; это не официальный государственный API.",
   "Проценты фракций рассчитываются только среди записанных голосов «за», «против» и «воздержался»; не голосовавшие указаны отдельно."
  ]}
 OUT.parent.mkdir(parents=True,exist_ok=True)
 OUT.write_text(json.dumps(snapshot,ensure_ascii=False,indent=2),encoding="utf-8")
 log("Снимок обновлён: "+str(OUT.stat().st_size)+" байт")
 return 0

if __name__=="__main__":
 sys.exit(main())
, text)
 if match:
  subject = match.group(1).strip().strip('"«» ')
  return subject[:900]
 return text[:900]

def describe_subject(subject, kind):
 s = re.sub(r"\s+", " ", str(subject or "")).strip().rstrip(".")
 if not s:
  return "Краткое описание пока недоступно: в записи нет отдельного предмета регулирования."
 patterns = [
  (r"^(?:О|Об|Обо) внесении изменений? в (.+)$", "Акт вносит изменения в "),
  (r"^(?:О|Об|Обо) признании утратившими силу (.+)$", "Акт признаёт утратившими силу "),
  (r"^(?:Об|О) утверждении (.+)$", "Акт посвящён утверждению "),
  (r"^(?:Об|О) установлении (.+)$", "Акт устанавливает "),
  (r"^(?:Об|О) определении (.+)$", "Акт определяет "),
  (r"^(?:О|Об) назначении (.+)$", "Акт посвящён назначению "),
  (r"^(?:О|Об) присвоении (.+)$", "Акт посвящён присвоению "),
  (r"^(?:О|Об) создании (.+)$", "Акт посвящён созданию "),
  (r"^(?:О|Об) проведении (.+)$", "Акт посвящён проведению "),
  (r"^(?:О|Об) мерах (.+)$", "Акт посвящён мерам "),
 ]
 for pattern, prefix in patterns:
  m = re.match(pattern, s, re.I)
  if m:
   return (prefix + m.group(1).strip().rstrip(".") + ".")[:1100]
 return ("По официальному названию акт посвящён следующему вопросу: " + s + ".")[:1100]

def infer_scope(subject):
 s = str(subject or "").lower().replace("ё", "е")
 checks = [
  (("труд", "работник", "работодател", "рабочего времени", "заработн"), "Труд и занятость"),
  (("налог", "налогоплатель", "налогов", "сборов"), "Налоги и сборы"),
  (("бюджет", "казнач", "межбюджет"), "Бюджет и государственные финансы"),
  (("образован", "обучающ", "образователь"), "Образование"),
  (("медицин", "здравоохран", "лекарств", "санитар"), "Здравоохранение"),
  (("транспорт", "автомобил", "дорожн", "железнодорож", "авиац"), "Транспорт"),
  (("жилищ", "жилого помещ", "коммуналь"), "Жильё и ЖКХ"),
  (("земель", "земельного участка", "сельскохозяйствен"), "Земельные отношения"),
  (("персональных данных", "персональн", "информационн", "цифров"), "Информация и цифровая сфера"),
  (("закуп", "электронной площад", "контрактной систем"), "Государственные и корпоративные закупки"),
  (("гражданск", "договор", "собственност", "обязательств"), "Гражданские и имущественные отношения"),
  (("уголов", "преступлен", "наказан", "административн"), "Ответственность и правонарушения"),
  (("миграц", "иностранных граждан", "гражданств"), "Миграция и гражданство"),
  (("государственн", "госслуж", "должност", "назначени", "комисси"), "Государственное управление и служба"),
  (("пенси", "социальн", "пособ", "инвалид"), "Социальная политика"),
  (("экологи", "природ", "лес", "водн"), "Природные ресурсы и экология"),
 ]
 found = [label for needles, label in checks if any(n in s for n in needles)]
 return found[:4] or ["Предмет определяется официальным названием; подробности — в тексте акта"]

def expected_issuer(kind):
 return {
  "Федеральный закон": "Федеральное Собрание Российской Федерации; закон подписывается Президентом РФ",
  "Федеральный конституционный закон": "Федеральное Собрание Российской Федерации; закон подписывается Президентом РФ",
  "Указ Президента": "Президент Российской Федерации",
  "Постановление Правительства": "Правительство Российской Федерации"
 }.get(kind, "См. официальную карточку документа")


def normalize_act(row):
 title=val(row,"complexName","title","name","documentName","DocumentName")
 typ=classify(title)
 if not title or not typ: return None
 eo=val(row,"eoNumber","EoNumber","numberOfPublication")
 number=val(row,"number","DocumentNumber")
 docdate=iso(val(row,"documentDate","DocumentDate","signDate"))
 pubdate=iso(val(row,"publishDateShort","publishDate","PublishDate"))
 if not pubdate and len(eo)>=12 and eo[4:12].isdigit():
  try: pubdate=dt.datetime.strptime(eo[4:12],"%Y%m%d").date().isoformat()
  except Exception: pass
 def positive(*names):
  try: return int(val(row,*names,default="0"))>0
  except Exception: return False
 def text_value(*names):
  return val(row,*names,default="")
 subject=extract_subject(title)
 pages=text_value("pagesCount","PagesCount")
 minjust_no=text_value("jdRegNumber","JdRegNumber")
 minjust_date=iso(text_value("jdRegDate","JdRegDate"))
 pdf_length=text_value("pdfFileLength","PdfFileLength")
 zip_length=text_value("zipFileLength","ZipFileLength")
 encoded=urllib.parse.quote(eo)
 summary=describe_subject(subject,typ[0])
 scope=infer_scope(subject)
 characteristics={
  "Вид документа":typ[0],
  "Издавший орган":expected_issuer(typ[0]),
  "Номер документа":number or "Не указан в карточке",
  "Дата подписания":docdate or "Не указана",
  "Дата официального опубликования":pubdate or "Не указана",
  "Номер электронного опубликования":eo or "Не указан",
  "Количество страниц":pages or "Нет данных",
  "Регистрация в Минюсте":(minjust_no + ((" от "+minjust_date) if minjust_date else "")) if minjust_no else "Сведения не указаны",
  "Файл официального текста":"PDF доступен" if positive("pdfFileLength","PdfFileLength") else ("ZIP доступен" if positive("zipFileLength","ZipFileLength") else "Файл не указан в метаданных")
 }
 return {
  "id":"pravo-"+(eo or re.sub(r"\W+","-",title.lower())[:70]),
  "eoNumber":eo,"title":title,"subject":subject,"type":typ[0],"category":typ[1],"number":number,
  "documentDate":docdate,"publishedAt":pubdate,
  "shortDescription":summary,"description":summary,"summaryBasis":"official_title",
  "summaryNotice":"Краткое описание составлено по официальному наименованию акта и не заменяет изучение полного текста.",
  "scopeTags":scope,"characteristics":characteristics,
  "issuingAuthority":expected_issuer(typ[0]),
  "pagesCount":pages,"minjustRegistrationNumber":minjust_no,"minjustRegistrationDate":minjust_date,
  "pdfFileLength":pdf_length,"zipFileLength":zip_length,
  "officialUrl":PRAVO_HTTPS+"/Document/View/"+encoded if eo else PRAVO_HTTPS,
  "pdfUrl":PRAVO_HTTPS+"/File/Pdf?eoNumber="+encoded if eo and positive("pdfFileLength","PdfFileLength") else "",
  "textDownloadUrl":PRAVO_HTTPS+"/File/Zip?eoNumber="+encoded if eo and positive("zipFileLength","ZipFileLength") else "",
  "textAvailable":bool(positive("pdfFileLength","PdfFileLength") or positive("zipFileLength","ZipFileLength")),
  "sourceName":"Официальный интернет-портал правовой информации","sourceType":"official"
 }

def fetch_legal():
 found={}
 diagnostics=[]
 # API supports PageSize and Index pagination. The collector does not send guessed filters.
 for index in range(1,7):
  url=PRAVO_HTTP+"/api/Documents?"+urllib.parse.urlencode({"PageSize":200,"Index":index})
  try:
   payload=fetch_pravo(url)
   rows=api_items(payload)
   if index==1 and not rows: raise RuntimeError("пустой список документов")
   for row in rows:
    act=normalize_act(row)
    day=parsedate(act.get("publishedAt")) if act else None
    if act and day and day>=CUTOFF: found[act["id"]]=act
   try: pages=int(payload.get("pagesTotalCount",0)) if isinstance(payload,dict) else 0
   except Exception: pages=0
   if not rows or (pages and index>=pages) or len(rows)<200: break
  except Exception as exc:
   diagnostics.append("Страница "+str(index)+": "+str(exc)[:180])
   break
 # Search core codes separately because their latest editions may be older than two years.
 for _,name,_ in CORE:
  try:
   p=fetch_pravo(PRAVO_HTTP+"/api/Documents?"+urllib.parse.urlencode({"Name":name,"PageSize":30,"Index":1}))
   for row in api_items(p):
    act=normalize_act(row)
    if act: found[act["id"]]=act
  except Exception as exc:
   diagnostics.append("Поиск "+name+": "+str(exc)[:90])
 result=sorted(found.values(),key=lambda x:x.get("publishedAt",""),reverse=True)
 return result,{"ok":bool(result),"count":len(result),"diagnostics":diagnostics[:8]}

def core_catalog():
 return [{"id":key,"title":title,"type":kind,"category":"Кодексы" if kind=="Кодекс" else "Конституция",
  "description":"Навигационная карточка. Полный текст и архив редакций должны быть подтверждены официальными документами.",
  "officialUrl":PRAVO_HTTPS,"catalogOnly":True} for key,title,kind in CORE]

def parse_csv(zf,name):
 matches=[n for n in zf.namelist() if n.lower().endswith("/"+name.lower()) or n.lower()==name.lower()]
 if not matches: return []
 text=zf.read(matches[0]).decode("utf-8-sig","replace")
 return list(csv.DictReader(io.StringIO(text)))

def dump_url_from_page(page):
 anchors=re.findall(r"""<a\b[^>]*href=["']([^"']+)["'][^>]*>(.*?)</a>""",page,re.I|re.S)
 links=[]
 for href,label in anchors:
  href=html.unescape(href.strip())
  label=re.sub(r"<[^>]+>"," ",html.unescape(label))
  if ".zip" in href.lower() or "zip" in label.lower() or "дамп" in label.lower():
   url=urllib.parse.urljoin(DUMA_BASE,href)
   if url.startswith(DUMA_BASE+"/"): links.append(url)
 if not links:
  links=re.findall(r"""https?://(?:www\.)?dumaboard\.online/[^"'<>\s]+\.zip(?:\?[^"'<>\s]*)?""",page,re.I)
 if not links: raise RuntimeError("На странице Dumaboard не найдена ссылка ZIP-выгрузки")
 return links[0]

def display_name(row):
 full=val(row,"full_name","fio","name")
 if full: return full
 return " ".join(x for x in [val(row,"surname","last_name"),val(row,"first_name","given_name"),val(row,"patronymic","middle_name")] if x).strip()

def choice_key(x):
 v=str(x or "").lower().replace("ё","е").strip()
 if v in ("за","yes","for","1","support","aye"): return "for"
 if v in ("против","no","against","-1"): return "against"
 if "воздерж" in v or v in ("abstain","neutral","0"): return "abstain"
 if "не голос" in v or "не участв" in v or v in ("not_voted","not voted","absent"): return "notVoted"
 return "unknown"

def make_duma():
 page=get_bytes(DUMA_DATA).decode("utf-8","replace")
 dump_url=dump_url_from_page(page)
 log("Скачиваю независимую машиночитаемую выгрузку: "+dump_url)
 zf=zipfile.ZipFile(io.BytesIO(get_bytes(dump_url,timeout=100)))
 if not any(Path(n).name.lower()=="meetings.csv" for n in zf.namelist()):
  raise RuntimeError("В ZIP нет meetings.csv")
 mt=parse_csv(zf,"meetings.csv")
 sp=parse_csv(zf,"speeches.csv")
 vm=parse_csv(zf,"votes.csv")
 vr=parse_csv(zf,"vote_records.csv")
 br=parse_csv(zf,"bills.csv")
 be=parse_csv(zf,"bill_events.csv")
 deputies={val(x,"id","deputy_id"):x for x in parse_csv(zf,"deputies.csv") if val(x,"id","deputy_id")}
 mandates={val(x,"id","mandate_id"):x for x in parse_csv(zf,"mandates.csv") if val(x,"id","mandate_id")}
 mandate_deputy={k:val(v,"deputy_id","deputyId") for k,v in mandates.items()}
 factions={val(x,"id","faction_id"):val(x,"short_name","name","title",default="Фракция") for x in parse_csv(zf,"factions.csv")}
 memberships=defaultdict(list)
 for row in parse_csv(zf,"faction_memberships.csv"): memberships[val(row,"mandate_id","member_id")].append(row)
 def faction_for(mid,day):
  for row in memberships.get(str(mid),[]):
   start=parsedate(val(row,"valid_from","from_date","start_date"))
   end=parsedate(val(row,"valid_to","to_date","end_date"))
   if (not start or not day or start<=day) and (not end or not day or day<=end):
    fid=val(row,"faction_id","factionId")
    if fid: return factions.get(fid,val(row,"faction_name","faction"))
  return ""
 meeting_map={}
 meetings=[]
 for row in mt:
  mid=val(row,"id","meeting_id","meetingId")
  day=iso(val(row,"date","meeting_date","started_at","created_at"))
  d=parsedate(day)
  if not mid or not d or d<CUTOFF: continue
  transcript=val(row,"transcript_url","transcript","source_url","url")
  if transcript and not transcript.startswith("http"): transcript=urllib.parse.urljoin("https://transcript.duma.gov.ru/",transcript)
  obj={"id":mid,"title":val(row,"title","name","kind","meeting_type",default="Заседание Государственной Думы"),
   "date":day,"topics":val(row,"agenda","topics","description",default="Повестка не указана в выгрузке"),
   "transcriptUrl":transcript or "https://duma.gov.ru/","sourceUrl":transcript or "https://duma.gov.ru/",
   "sourceName":"Независимая выгрузка; ссылка на первичный материал Госдумы","sourceType":"aggregator","speeches":[],"votes":[]}
  meeting_map[mid]=obj; meetings.append(obj)
 speeches=[]
 for i,row in enumerate(sp):
  mid=val(row,"meeting_id","meetingId","session_id")
  if mid not in meeting_map: continue
  mandate=val(row,"mandate_id","mandateId","speaker_mandate_id")
  deputy_id=val(row,"deputy_id","deputyId") or mandate_deputy.get(mandate,"")
  speaker=val(row,"speaker_name","speaker","deputy_name") or display_name(deputies.get(deputy_id,{})) or "Выступающий не указан"
  item={"id":val(row,"id","speech_id",default=str(i)),"speaker":speaker,
   "faction":faction_for(mandate,parsedate(meeting_map[mid]["date"])) or val(row,"faction","faction_name"),
   "topic":val(row,"agenda_item","topic","subject"),
   "text":val(row,"summary","text","speech_text","transcript_text","content"),
   "sourceUrl":meeting_map[mid]["transcriptUrl"],"meetingId":mid}
  if item["text"] or speaker!="Выступающий не указан":
   speeches.append(item); meeting_map[mid]["speeches"].append(item)
 vote_meta={val(x,"id","vote_id","voteId"):x for x in vm if val(x,"id","vote_id","voteId")}
 grouped=defaultdict(list)
 for row in vr:
  vid=val(row,"vote_id","voteId","id_vote")
  if vid: grouped[vid].append(row)
 votes=[]
 for vid,rows in grouped.items():
  meta=vote_meta.get(vid,{})
  day=iso(val(meta,"date","vote_date","created_at"))
  mid=val(meta,"meeting_id","meetingId","session_id")
  if mid not in meeting_map and day:
   candidates=[x for x in meetings if x["date"]==day]
   if len(candidates)==1: mid=candidates[0]["id"]
  totals=Counter(); factions_count=defaultdict(Counter)
  for row in rows:
   mandate=val(row,"mandate_id","mandateId")
   key=choice_key(val(row,"choice","vote","result","value"))
   faction=val(row,"faction","faction_name") or faction_for(mandate,parsedate(day)) or "Фракция не определена"
   if key!="unknown": totals[key]+=1; factions_count[faction][key]+=1
  by_faction=[]
  for name,count in sorted(factions_count.items()):
   total=count["for"]+count["against"]+count["abstain"]
   by_faction.append({"name":name,"for":count["for"],"against":count["against"],"abstain":count["abstain"],"notVoted":count["notVoted"],"counted":total,
    "forPct":round(count["for"]*100/total,1) if total else None,
    "againstPct":round(count["against"]*100/total,1) if total else None,
    "abstainPct":round(count["abstain"]*100/total,1) if total else None})
  vote={"id":vid,"meetingId":mid,"date":day,"title":val(meta,"title","subject","bill_title","name",default="Поимённое голосование"),
   "for":totals["for"],"against":totals["against"],"abstain":totals["abstain"],"notVoted":totals["notVoted"],
   "recorded":sum(totals.values()),"factions":by_faction,
   "sourceUrl":val(meta,"source_url","url","vote_url",default="https://vote.duma.gov.ru/")}
  votes.append(vote)
  if mid in meeting_map: meeting_map[mid]["votes"].append(vote)
 bills=[]
 for row in br:
  title=val(row,"title","name","subject")
  if title:
   bills.append({"id":val(row,"id","bill_id","billId",default=title[:65]),"title":title,
    "number":val(row,"number","bill_number","registration_number"),"status":val(row,"status","stage","current_stage"),
    "date":iso(val(row,"date","introduced_at","created_at")),
    "sourceUrl":val(row,"source_url","url",default="https://sozd.duma.gov.ru/")})
 events=[]
 for i,row in enumerate(be):
  title=val(row,"title","event","stage","name","description")
  day=iso(val(row,"date","event_date","created_at"))
  if title and day:
   events.append({"id":val(row,"id","event_id",default="bill-event-"+str(i)),
    "billId":val(row,"bill_id","billId"),"title":title,"body":val(row,"description","summary","details"),
    "stage":val(row,"stage","event_type",default=title),"createdAt":epoch(day),
    "sourceUrl":val(row,"source_url","url",default="https://sozd.duma.gov.ru/"),"sourceType":"aggregator"})
 meetings.sort(key=lambda x:x["date"],reverse=True)
 votes.sort(key=lambda x:x.get("date",""),reverse=True)
 bills.sort(key=lambda x:x.get("date",""),reverse=True)
 events.sort(key=lambda x:x["createdAt"],reverse=True)
 return {"meetings":meetings[:500],"speeches":speeches[:5000],"votes":votes[:3000],"bills":bills[:1000],"events":events[:2000],
  "dumpUrl":dump_url,"counts":{"meetings":len(meetings),"speeches":len(speeches),"votes":len(votes),"bills":len(bills),"events":len(events)}}

def main():
 log("Получаю официальные публикации правовых актов…")
 try:
  laws,legal_status=fetch_legal()
  log("Официальный портал вернул "+str(len(laws))+" документов")
 except Exception as exc:
  laws=[]; legal_status={"ok":False,"count":0,"error":str(exc)[:260]}
  log("Официальный портал недоступен: "+str(exc)[:220])
 try:
  duma=make_duma()
  parliament_status={"ok":True,**duma["counts"],"dumpUrl":duma["dumpUrl"]}
  log("Парламентские данные: "+json.dumps(duma["counts"],ensure_ascii=False))
 except Exception as exc:
  duma={"meetings":[],"speeches":[],"votes":[],"bills":[],"events":[],"counts":{}}
  parliament_status={"ok":False,"error":str(exc)[:260]}
  log("Выгрузка заседаний не получена: "+str(exc)[:220])
 if not laws and not parliament_status["ok"]:
  log("Оба источника недоступны; прежний снимок оставлен без изменений.")
  return 2
 events=list(duma.get("events",[]))
 for law in laws:
  if law.get("publishedAt"):
   events.append({"id":"publication-"+law["id"],"title":"Опубликован нормативный акт","body":law["title"],
    "stage":"Официальное опубликование","createdAt":epoch(law["publishedAt"]),
    "sourceUrl":law["officialUrl"],"sourceName":law["sourceName"],"sourceType":"official","lawId":law["id"]})
 events.sort(key=lambda x:x["createdAt"],reverse=True)
 snapshot={
  "schemaVersion":3,"generatedAt":dt.datetime.now(dt.timezone.utc).isoformat(),
  "periodFrom":CUTOFF.isoformat(),"periodTo":TODAY.isoformat(),"catalog":core_catalog(),"laws":laws,
  "meetings":duma.get("meetings",[]),"speeches":duma.get("speeches",[]),"votes":duma.get("votes",[]),
  "bills":duma.get("bills",[]),"events":events,
  "sources":{"legalPortal":{"name":"Официальный интернет-портал правовой информации","url":PRAVO_HTTPS,"type":"official"},
   "duma":{"name":"Государственная Дума РФ","url":"https://duma.gov.ru/","type":"official"},
   "dumaboard":{"name":"Dumaboard — независимый агрегатор открытых данных","url":DUMA_DATA,"type":"aggregator"}},
  "sourceStatus":{"legalPortal":legal_status,"parliament":parliament_status},
  "counts":{"laws":len(laws),"catalog":len(CORE),"meetings":len(duma.get("meetings",[])),
   "speeches":len(duma.get("speeches",[])),"votes":len(duma.get("votes",[])),
   "bills":len(duma.get("bills",[])),"events":len(events)},
  "limitations":[
   "Текущий сборщик загружает реквизиты актов и ссылки на официальные PDF/ZIP, но ещё не раскладывает каждый текст по главам и статьям.",
   "Полный архив редакций требует сверки текстов изменяющих актов и точных периодов действия; дата публикации не подменяет дату вступления в силу.",
   "Заседания и поимённые голосования загружаются через независимую выгрузку Dumaboard с первичными ссылками; это не официальный государственный API.",
   "Проценты фракций рассчитываются только среди записанных голосов «за», «против» и «воздержался»; не голосовавшие указаны отдельно."
  ]}
 OUT.parent.mkdir(parents=True,exist_ok=True)
 OUT.write_text(json.dumps(snapshot,ensure_ascii=False,indent=2),encoding="utf-8")
 log("Снимок обновлён: "+str(OUT.stat().st_size)+" байт")
 return 0

if __name__=="__main__":
 sys.exit(main())
