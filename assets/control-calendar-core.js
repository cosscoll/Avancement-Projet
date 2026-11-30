/* CONTROL calendar: local-only conflicts and personal iCalendar export.
   No remote scheduling, permissions, invitations or background notifications. */
(()=>{'use strict';
 const DURATIONS=Object.freeze([15,30,45,60,90,120,180,240]);
 function localDateTime(value){
   if(typeof value!=='string')return null;
   const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
   if(!m)return null;
   const [y,month,d,h,min]=m.slice(1).map(Number);
   if(y<2000||y>2100||month<1||month>12||d<1||d>31||h>23||min>59)return null;
   const result=new Date(y,month-1,d,h,min);
   // Reject nonexistent local wall time, notably at the spring DST transition.
   if(result.getFullYear()!==y||result.getMonth()!==month-1||result.getDate()!==d||result.getHours()!==h||result.getMinutes()!==min)return null;
   return result;
 }
 function localValue(date){
   const d=date instanceof Date?date:new Date(date);
   if(!Number.isFinite(+d))return '';
   const p=n=>String(n).padStart(2,'0');
   return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());
 }
 function defaultValue(now=new Date()){
   const d=new Date(+now);
   d.setSeconds(0,0);
   d.setMinutes(Math.ceil((d.getMinutes()+1)/15)*15);
   return localValue(d);
 }
 function validDuration(value){const n=Number(value);return DURATIONS.includes(n)?n:null}
 function eventStart(row){
   const local=localDateTime(row?.date);
   if(local)return local;
   // JavaScript Date.parse normalizes invalid local dates such as February 30.
   if(typeof row?.date==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(row.date))return null;
   const parsed=Date.parse(row?.date||'');
   return Number.isFinite(parsed)?new Date(parsed):null;
 }
 function eventRange(row){
   const start=eventStart(row);
   if(!start)return null;
   const duration=validDuration(row?.durationMinutes)??30;
   return {start:+start,end:+start+duration*60000};
 }
 function meetingRange(row){
   const start=Date.parse(row?.startsAt||'');
   const duration=Number(row?.minutes);
   if(!Number.isFinite(start)||!Number.isFinite(duration)||duration<=0||duration>1440)return null;
   return {start,end:start+duration*60000};
 }
 function conflicts(candidate,events=[],meetings=[],excludingId=''){
   const start=localDateTime(candidate?.date),duration=validDuration(candidate?.durationMinutes);
   if(!start||!duration)return {error:'Choisis une date, une heure et une durée valides.',matches:[]};
   const end=+start+duration*60000;
   const matches=[];
   const overlap=(r)=>r&&+start<r.end&&end>r.start;
   for(const row of Array.isArray(events)?events:[]){
     if(!row||row.id===excludingId)continue;
     if(overlap(eventRange(row)))matches.push({kind:'Événement',id:row.id||'',title:String(row.title||'Sans titre')});
   }
   for(const row of Array.isArray(meetings)?meetings:[]){
     if(row&&overlap(meetingRange(row)))matches.push({kind:'Rendez-vous',id:row.id||'',title:String(row.title||'Sans titre')});
   }
   return {error:null,matches};
 }
 function icalText(value){
   return String(value??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
 }
 function fold(line){
   const encode=new TextEncoder(),rows=[];let current='',size=0;
   for(const character of line){
     const bytes=encode.encode(character).length;
     if(current&&size+bytes>75){rows.push(current);current=' '+character;size=1+bytes}
     else{current+=character;size+=bytes}
   }
   rows.push(current);return rows.join('\r\n');
 }
 function icalEvent(row){
   const r=eventRange(row);
   if(!r)throw Error('Date invalide.');
   const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
   const uid=String(row.id||'event').replace(/[^a-z0-9_-]/gi,'').slice(0,90)||'event';
   const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CONTROL IA//Agenda local//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',
    'UID:'+uid+'@control.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(r.start),'DTEND:'+stamp(r.end),
    'SUMMARY:'+icalText(row.title||'Événement')];
   if(row.details)lines.push('DESCRIPTION:'+icalText(row.details));
   lines.push('END:VEVENT','END:VCALENDAR');
   return lines.map(fold).join('\r\n')+'\r\n';
 }

 function icalUtc(value){
   const m=/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})00Z$/.exec(value||'');
   if(!m||+m[1]<2000||+m[1]>2100)return null;
   const iso=m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':00.000Z';
   const d=new Date(iso);
   return Number.isFinite(+d)&&d.toISOString()===iso?d:null;
 }
 function importIcal(text){
   if(typeof text!=='string'||text.length>1000000)throw Error('Fichier calendrier trop volumineux.');
   const lines=text.replace(/^\uFEFF/,'').replace(/\r\n|\r/g,'\n').replace(/\n[ \t]/g,'').split('\n').filter(x=>x.trim());
   if(lines[0]?.toUpperCase()!=='BEGIN:VCALENDAR'||lines.at(-1)?.toUpperCase()!=='END:VCALENDAR')throw Error('Fichier iCalendar invalide.');
   const rows=[],skipped=[],seen=new Set(),stack=[];let event=null,number=0;
   const decode=s=>s.replace(/\\([nN,;\\])/g,(_,v)=>v.toLowerCase()==='n'?' ':v).trim();
   function finish(){
    const p=event;event=null;number++;
    if(number>500)throw Error('500 événements maximum par fichier.');
    const skip=reason=>skipped.push({number,reason});
    if(p.invalid||p.RRULE||p.RDATE||p.EXDATE||p['RECURRENCE-ID']||p.STATUS?.value?.toUpperCase()==='CANCELLED')return skip('Récurrence, annulation ou champs multiples non pris en charge.');
    if(!p.UID||p.UID.params||!p.UID.value||p.UID.value.length>512)return skip('Identifiant d’événement absent ou invalide.');
    const uid=p.UID.value;
    if(seen.has(uid))return skip('Identifiant répété dans le fichier.');
    if(p.DTSTART?.params||p.DTEND?.params)return skip('Fuseau nommé ou journée entière non pris en charge.');
    const start=icalUtc(p.DTSTART?.value),end=icalUtc(p.DTEND?.value);
    if(!start||!end)return skip('Date UTC explicite et heure de fin requises.');
    const duration=(+end-+start)/60000,date=localValue(start);
    if(!validDuration(duration)||+localDateTime(date)!==+start)return skip('Durée ou conversion horaire non compatible.');
    const title=decode(p.SUMMARY?.value||'');
    if(!title||title.length>160||/[\u0000-\u001f\u007f]/.test(title))return skip('Intitulé absent ou trop long.');
    seen.add(uid);rows.push({title,date,durationMinutes:duration,sourceUid:uid});
   }
   for(const line of lines){
    const colon=line.indexOf(':');if(colon<1)throw Error('Ligne iCalendar invalide.');
    const header=line.slice(0,colon),split=header.indexOf(';'),name=(split<0?header:header.slice(0,split)).toUpperCase(),params=split<0?'':header.slice(split+1),value=line.slice(colon+1);
    if(name==='BEGIN'){
     const type=value.toUpperCase();
     if(!stack.length&&type!=='VCALENDAR')throw Error('Calendrier invalide.');
     if(type==='VEVENT'){if(stack.length!==1||stack[0]!=='VCALENDAR'||event)throw Error('Événement imbriqué invalide.');event=Object.create(null)}
     stack.push(type);if(stack.length>12)throw Error('Calendrier trop imbriqué.');continue;
    }
    if(name==='END'){
     const type=value.toUpperCase();if(stack.pop()!==type)throw Error('Composant iCalendar incomplet.');
     if(type==='VEVENT')finish();continue;
    }
    if(event&&stack.at(-1)==='VEVENT'&&['UID','DTSTART','DTEND','SUMMARY','RRULE','RDATE','EXDATE','RECURRENCE-ID','STATUS'].includes(name)){
     if(Object.hasOwn(event,name))event.invalid=true;
     event[name]={value,params};
    }
   }
   if(stack.length||event)throw Error('Calendrier incomplet.');
   return {rows,skipped};
 }
 function importDuplicate(row,events=[]){
   return events.some(e=>e?.sourceUid===row.sourceUid||(e?.title===row.title&&eventRange(e)?.start===+localDateTime(row.date)&&validDuration(e.durationMinutes)===row.durationMinutes));
 }
 window.CONTROL_CALENDAR_CORE=Object.freeze({DURATIONS,localDateTime,localValue,defaultValue,validDuration,eventRange,meetingRange,conflicts,icalEvent,importIcal,importDuplicate});
})();