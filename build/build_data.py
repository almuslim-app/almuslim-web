#!/usr/bin/env python3
"""
build_data.py — يبني ملفات بيانات التطبيق من مصادرها الأصلية.

المصادر (تُنزَّل مرة واحدة عند البناء، ثم تُحزَم داخل التطبيق):
  * نص القرآن: مصحف التنزيل (الرسم العثماني) عبر واجهة alquran.cloud
    https://api.alquran.cloud/v1/quran/quran-uthmani
  * الأذكار: حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني، عبر
    https://github.com/YousefAsalya/Islamic-Pro-azkar-API (data/ar.json)

الناتج:
  data/quran.json   114 سورة، 6236 آية، نص عثماني كامل
  data/adhkar.json  أذكار الصباح والمساء والنوم وبعد الصلاة والاستيقاظ
  data/verses.json  آيات مختارة لآية اليوم (نصها مأخوذ من quran.json نفسه)
"""

import json
import re
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, '..', '..', 'data'))
OUT = os.path.abspath(os.path.join(HERE, '..', 'data'))

SURAH_NAMES = [
    'الفاتحة',
    'البقرة',
    'آل عمران',
    'النساء',
    'المائدة',
    'الأنعام',
    'الأعراف',
    'الأنفال',
    'التوبة',
    'يونس',
    'هود',
    'يوسف',
    'الرعد',
    'إبراهيم',
    'الحجر',
    'النحل',
    'الإسراء',
    'الكهف',
    'مريم',
    'طه',
    'الأنبياء',
    'الحج',
    'المؤمنون',
    'النور',
    'الفرقان',
    'الشعراء',
    'النمل',
    'القصص',
    'العنكبوت',
    'الروم',
    'لقمان',
    'السجدة',
    'الأحزاب',
    'سبأ',
    'فاطر',
    'يس',
    'الصافات',
    'ص',
    'الزمر',
    'غافر',
    'فصلت',
    'الشورى',
    'الزخرف',
    'الدخان',
    'الجاثية',
    'الأحقاف',
    'محمد',
    'الفتح',
    'الحجرات',
    'ق',
    'الذاريات',
    'الطور',
    'النجم',
    'القمر',
    'الرحمن',
    'الواقعة',
    'الحديد',
    'المجادلة',
    'الحشر',
    'الممتحنة',
    'الصف',
    'الجمعة',
    'المنافقون',
    'التغابن',
    'الطلاق',
    'التحريم',
    'الملك',
    'القلم',
    'الحاقة',
    'المعارج',
    'نوح',
    'الجن',
    'المزمل',
    'المدثر',
    'القيامة',
    'الإنسان',
    'المرسلات',
    'النبأ',
    'النازعات',
    'عبس',
    'التكوير',
    'الانفطار',
    'المطففين',
    'الانشقاق',
    'البروج',
    'الطارق',
    'الأعلى',
    'الغاشية',
    'الفجر',
    'البلد',
    'الشمس',
    'الليل',
    'الضحى',
    'الشرح',
    'التين',
    'العلق',
    'القدر',
    'البينة',
    'الزلزلة',
    'العاديات',
    'القارعة',
    'التكاثر',
    'العصر',
    'الهمزة',
    'الفيل',
    'قريش',
    'الماعون',
    'الكوثر',
    'الكافرون',
    'النصر',
    'المسد',
    'الإخلاص',
    'الفلق',
    'الناس',
]

DIACRITICS = re.compile(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]')


def bare(text):
    """النص بلا تشكيل، للمقارنة والبحث (ألف الوصل تُحسب ألفًا)."""
    return DIACRITICS.sub('', text.replace('\u0671', '\u0627'))


BISMILLAH_TOKENS = ['بسم', 'الله', 'الرحمن', 'الرحيم']


def build_quran():
    raw = json.load(open(os.path.join(SRC, 'quran-uthmani.json'), encoding='utf-8-sig'))
    surahs = raw['data']['surahs']
    out = []
    for s in surahs:
        name = SURAH_NAMES[s['number'] - 1]
        ayahs = []
        for a in s['ayahs']:
            text = a['text'].replace('\ufeff', '').strip()
            if a['numberInSurah'] == 1 and s['number'] not in (1, 9):
                tokens = text.split(' ')
                if [bare(t) for t in tokens[:4]] == BISMILLAH_TOKENS:
                    text = ' '.join(tokens[4:]).strip()
            ayahs.append(text)
        out.append({
            'n': s['number'],
            'name': name,
            'type': 'مكية' if s['revelationType'] == 'Meccan' else 'مدنية',
            'ayahs': ayahs,
        })
    assert len(out) == 114
    assert sum(len(x['ayahs']) for x in out) == 6236
    json.dump({'source': 'Tanzil Uthmani', 'count': 6236, 'surahs': out},
              open(os.path.join(OUT, 'quran.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    return out


# --- الأذكار -----------------------------------------------------------

ARABIC_NUMBERS = {
    'مرة': 1, 'مرّة': 1, 'مرَّاتٍ': 3, 'مرات': 3, 'مرّةً': 1,
    'ثلاث': 3, 'ثلاثاً': 3, 'ثلاثَ': 3, 'أربع': 4, 'أربعَ': 4,
    'خمس': 5, 'ست': 6, 'سبع': 7, 'سبعَ': 7, 'ثمان': 8, 'تسع': 9,
    'عشر': 10, 'عشرَ': 10, 'إحدى': 1, 'اثنتي': 2, 'اثنتا': 2,
    'مائة': 100, 'مئة': 100, 'مائةَ': 100, 'مائةً': 100,
}


def _count_from(text):
    """يستخرج عدد التكرار من عبارة مثل (ثلاث مرات) أو (مائة مرة)."""
    for group in re.findall(r'\(([^()]{0,45})\)', text):
        if 'مر' not in bare(group):
            continue
        for word in re.findall(r'[\u0621-\u064A]+', bare(group)):
            if word in ARABIC_NUMBERS and ARABIC_NUMBERS[word] > 1:
                return ARABIC_NUMBERS[word]
    return None


def clean_text(text):
    """يزيل أقواس المصدر المزدوجة ويحوّل المسافات المتعددة."""
    text = re.sub(r'\[[^\]]*\]', ' ', text)          # ملاحظات المساء بين []
    text = re.sub(r'\s+', ' ', text).strip()
    while text.startswith('(('):
        text = text[2:].strip()
    while text.endswith(')).') or text.endswith('))'):
        text = text[:-3].strip() if text.endswith(')).') else text[:-2].strip()
    return text.strip()


def tidy(text):
    """ينظف بقايا الحواشي في نهاية النص دون المساس بالنص نفسه."""
    prev = None
    while prev != text:
        prev = text
        text = re.sub(r'\s*[،,]?\s*(أَوْ|أو|أَو|او)\s*$', '', text).strip()
        m = re.search(r'\s*\(([^()]{0,50})\)\s*[.،]?\s*$', text)
        if m and m.start() > 20:
            text = text[:m.start()].strip()
        text = re.sub(r'[.،,]\s*$', '', text).strip()
    if text.startswith('(') and text.endswith(')') and text.count('(') == 1 and text.count(')') == 1:
        text = text[1:-1].strip()
    while text.count(')') > text.count('(') and text.endswith(')'):
        text = text[:-1].strip()
    return text


def split_note(text):
    """يفصل ملاحظة التكرار في آخر النص: '(...) (ثلاث مرات).'"""
    matches = list(re.finditer(r'\(([^()]{0,45})\)\s*[.،]?\s*$', text))
    if matches:
        note = matches[-1].group(1).strip()
        if 'مر' in bare(note) or 'اذا' in bare(note):
            return text[:matches[-1].start()].strip(), note
    return text, ''


# صيغ المساء الستة مأخوذة حرفيًا من بدائل «وإذا أمسى قال» المذكورة في المصدر نفسه
EVENING_OVERRIDES = {
    3: ('أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، '
        'لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ '
        'وَخَيرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ '
        'مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ'),
    4: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
    6: ('اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتِكَ، وَجَمِيعَ خَلْقِكَ، '
        'أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّداً عَبْدُكَ وَرَسُولُكَ'),
    7: ('اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، '
        'فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ'),
    15: ('أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُـمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: '
         'فَتْحَهَا، وَنَصْرَهَا، وَنورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا'),
    16: ('أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلاَمِ، وَعَلَى كَلِمَةِ الْإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ '
         'صلى الله عليه وسلم، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفاً مُسْلِماً وَمَا كَانَ مِنَ الْمُشْرِكِينَ'),
}


def build_adhkar():
    raw = json.load(open(os.path.join(SRC, 'azkar_ar.json'), encoding='utf-8-sig'))
    by_id = {c['id']: c for c in raw}

    morning_ids = [i for i in range(1, 23)] + [24]
    evening_ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22, 23, 24]

    def items(chapter, ids, evening=False):
        src = {it['id']: it for it in by_id[chapter]['array']}
        out = []
        for i in ids:
            it = src[i]
            text = it['text']
            note = ''
            if evening and chapter == 27 and i in EVENING_OVERRIDES:
                text = EVENING_OVERRIDES[i]
            else:
                text = clean_text(text)
                text, note = split_note(text)
                text = tidy(clean_text(text))
            count = _count_from(it['text']) or it.get('count') or 1
            out.append({'text': text, 'count': count, 'note': note})
        return out

    occasions = [
        {'id': 'morning', 'title': 'أذكار الصباح', 'subtitle': 'بعد الفجر إلى الضحى',
         'hint': 'تُقال في الصباح', 'items': items(27, morning_ids)},
        {'id': 'evening', 'title': 'أذكار المساء', 'subtitle': 'بعد العصر إلى المغرب',
         'hint': 'تُقال في المساء', 'items': items(27, evening_ids, evening=True)},
        {'id': 'sleep', 'title': 'أذكار النوم', 'subtitle': 'قبل أن تنام',
         'hint': 'عند النوم', 'items': items(28, [i for i in range(1, 14)])},
        {'id': 'after-prayer', 'title': 'أذكار بعد الصلاة', 'subtitle': 'بعد كل صلاة مفروضة',
         'hint': 'بعد السلام', 'items': items(25, [i for i in range(1, 9)])},
        {'id': 'waking', 'title': 'أذكار الاستيقاظ', 'subtitle': 'حين تستيقظ من نومك',
         'hint': 'عند الاستيقاظ', 'items': items(1, [i for i in range(1, 5)])},
    ]

    for occ in occasions:
        assert len(occ['items']) >= 4, occ['id']
        for item in occ['items']:
            assert item['text'], occ['id']
            assert item['count'] >= 1

    json.dump({
        'source': 'حصن المسلم — سعيد بن علي بن وهف القحطاني',
        'occasions': occasions,
    }, open(os.path.join(OUT, 'adhkar.json'), 'w', encoding='utf-8'),
        ensure_ascii=False, separators=(',', ':'))
    return occasions


# --- آية اليوم ---------------------------------------------------------

VERSE_REFS = [
    (2, 255), (2, 286), (3, 8), (3, 139), (3, 159), (3, 173), (3, 200),
    (4, 103), (6, 17), (7, 56), (9, 51), (10, 57), (11, 88), (13, 28),
    (14, 7), (16, 97), (17, 80), (18, 10), (20, 25), (21, 87), (23, 118),
    (24, 35), (25, 74), (29, 69), (33, 41), (33, 56), (39, 53), (40, 60),
    (55, 13), (57, 4), (59, 22), (65, 3), (67, 1), (73, 8), (87, 14),
    (93, 5), (94, 5), (103, 3), (112, 1), (2, 152), (8, 46), (16, 90),
]


def build_verses(quran):
    verses = []
    for surah_no, ayah_no in VERSE_REFS:
        surah = quran[surah_no - 1]
        text = surah['ayahs'][ayah_no - 1]
        verses.append({
            'surah': surah_no,
            'ayah': ayah_no,
            'surahName': surah['name'],
            'text': text,
        })
    json.dump(verses, open(os.path.join(OUT, 'verses.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    return verses


def main():
    os.makedirs(OUT, exist_ok=True)
    quran = build_quran()
    build_adhkar()
    build_verses(quran)
    for f in ('quran.json', 'adhkar.json', 'verses.json'):
        p = os.path.join(OUT, f)
        print(f'{f}: {os.path.getsize(p) / 1024:.0f} KB')


if __name__ == '__main__':
    main()
