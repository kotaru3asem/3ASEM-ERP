import { useEffect, useState } from 'react';

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function toHijri(date: Date) {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value?.replace(/[^\d]/g, '') ?? 0);
  return { day: get('day'), month: get('month'), year: get('year') };
}

export default function ClockCalendar() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const h = toHijri(now);
  // Eastern Arabic digits (1-2-3) for the clock
  const time = now.toLocaleTimeString('ar-EG-u-nu-arab', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  // Gregorian date with Eastern Arabic digits (day/month/year)
  const grego = now.toLocaleDateString('ar-EG-u-nu-arab', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const gregoLabel = `${grego} م`;

  return (
    <div className="glass flex items-center gap-2 rounded-lg px-2.5 py-1 md:gap-3 md:px-4 md:py-1.5" dir="rtl">
      <div className="text-center">
        <div className="text-xs font-black leading-none accent-text tabular-nums md:text-sm">{time}</div>
        <div className="mt-0.5 hidden text-[9px] text-white/40 sm:block">{AR_DAYS[now.getDay()]}</div>
      </div>
      <div className="hidden h-6 w-px bg-white/10 sm:block" />
      <div className="hidden text-center leading-tight sm:block">
        {/* Gregorian (ميلادي) */}
        <div className="text-[10px] font-bold text-sky-300/90">{gregoLabel}</div>
        {/* Hijri (هجري) */}
        <div className="text-[10px] font-bold text-white/60">{h.day} {HIJRI_MONTHS[h.month - 1]} {h.year}هـ</div>
      </div>
    </div>
  );
}
