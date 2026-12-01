"""Build the IOE data files used by the app.

Inputs
  docs/500+ TỪ VỰNG TIẾNG ANH ÔN THI IOE LỚP 2.pdf   (vocabulary by topic, IPA, examples)
  docs/200+ BÀI TẬP LUYỆN THI IOE LỚP 2.pdf          (workbook with answer key)
  scripts/ioe/base.json                              (hand-written words, patterns, fill-in items)

Outputs
  src/data/ioe/vocab.json  topics -> words (+ picture), sentence pool, fill-in items
  src/data/ioe/bank.json   multiple-choice items from the workbook, answers taken from its key

Run:  python scripts/ioe/build_ioe_data.py      (needs `pip install pymupdf`)
The PDFs are not committed; the generated JSON is.
"""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / 'docs'
OUT = ROOT / 'src' / 'data' / 'ioe'


def pdf_lines(prefix: str) -> list[str]:
    path = next(p for p in DOCS.glob('*.pdf') if p.name.startswith(prefix))
    text = ''.join(page.get_text() + '\n' for page in pymupdf.open(path))
    return [line.strip() for line in text.splitlines() if line.strip()]


# ---------------------------------------------------------------------------
# Vocabulary PDF
# ---------------------------------------------------------------------------
VOCAB_TOPIC_IDS = {
    1: 'greetings', 2: 'numbers', 3: 'colors', 4: 'family', 5: 'school', 6: 'classroom', 7: 'body',
    8: 'feelings', 9: 'toys', 10: 'animals', 11: 'food', 12: 'fruits', 13: 'clothes', 14: 'weather',
    15: 'daily', 16: 'home', 17: 'places', 18: 'transport', 19: 'hobbies', 20: 'festivals', 21: 'actions',
    22: 'adjectives', 23: 'prepositions', 24: 'time', 25: 'expressions',
}
# Cells the PDF lost or split badly; keyed by (topic, Vietnamese meaning) or raw word.
WORD_FIXES = {'thankyou': 'thank you', 'excuseme': 'excuse me', 'seventee n': 'seventeen'}
EMPTY_WORD_FIXES = {('family', 'ông'): 'grandfather', ('hobbies', 'bóng rổ'): 'basketball'}
POS_START = ('noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'interjection', 'number',
             'possessive', 'phrase', 'determiner', 'conjunction', 'expression', 'question', 'modal', 'article',
             'ordinal', 'sentence', 'phrasal', 'exclamation')
HEADER = {'Từ vựng', 'Phiên âm', 'Nghĩa tiếng', 'Việt', 'Từ loại', 'Ví dụ'}
WORD_LINE = re.compile(r"[A-Za-z'’ ()/,.?!-]+")


def parse_vocab() -> dict[str, list[dict]]:
    lines = pdf_lines('500')
    index = next(i for i, line in enumerate(lines) if line.startswith('Chủ đề 1:') and '...' not in line)
    topics: dict[str, list[dict]] = {}
    topic_id = None
    pending: list[str] = []
    while index < len(lines):
        line = lines[index]
        match = re.match(r'Chủ đề (\d+): (.+?) \((.+)\)\s*$', line)
        if match and '...' not in line:
            topic_id = VOCAB_TOPIC_IDS[int(match.group(1))]
            topics[topic_id] = []
            pending = []
            index += 1
            continue
        if line in HEADER:
            index += 1
            continue
        if line.startswith('/') and topic_id:
            word_lines: list[str] = []
            while pending and WORD_LINE.fullmatch(pending[-1]) and not pending[-1].endswith('.'):
                word_lines.insert(0, pending.pop())
                if len(word_lines) == 2:
                    break
            if pending and topics[topic_id]:
                topics[topic_id][-1]['exampleVi'] = (topics[topic_id][-1]['exampleVi'] + ' ' + ' '.join(pending)).strip()
            pending = []
            if len(word_lines) == 2 and len(word_lines[1]) <= 3 and ' ' not in word_lines[0]:
                word = ''.join(word_lines)
            else:
                word = ' '.join(word_lines)
            ipa = line
            index += 1
            while not ipa.endswith('/') and index < len(lines):
                ipa += lines[index]
                index += 1
            vi: list[str] = []
            while index < len(lines) and not lines[index].lower().startswith(POS_START):
                vi.append(lines[index])
                index += 1
            pos: list[str] = []
            while index < len(lines) and lines[index].lower().startswith(POS_START) and len(pos) < 2:
                pos.append(lines[index])
                index += 1
            example: list[str] = []
            while index < len(lines) and not lines[index].startswith('→'):
                example.append(lines[index])
                index += 1
            example_vi = ''
            if index < len(lines) and lines[index].startswith('→'):
                example_vi = lines[index][1:].strip()
                index += 1
            vi_text = ' '.join(vi)
            word = WORD_FIXES.get(word, word) or EMPTY_WORD_FIXES.get((topic_id, vi_text), '')
            topics[topic_id].append({
                'english': word, 'ipa': ipa.replace(' ', ''), 'vietnamese': vi_text, 'pos': ' '.join(pos),
                'example': ' '.join(example), 'exampleVi': example_vi,
            })
            continue
        pending.append(line)
        index += 1
    for entries in topics.values():
        for entry in entries:
            entry['exampleVi'] = re.sub(r'\s+', ' ', entry['exampleVi']).strip()
            entry['example'] = re.sub(r'\s+', ' ', entry['example']).strip()
    return topics


# ---------------------------------------------------------------------------
# Pictures: emoji for concrete words, colour swatches, digits/shapes as glyphs.
# Only clear, unambiguous pictures; everything else is text-only.
# ---------------------------------------------------------------------------
EMOJI = {
    # people & greetings
    'hello': '👋', 'boy': '👦', 'girl': '👧', 'child': '🧒', 'children': '👧👦', 'teacher': '🧑‍🏫', 'student': '🧑‍🎓',
    'friend': '🧑‍🤝‍🧑', 'morning': '🌅', 'evening': '🌆', 'night': '🌃', 'name': '📛', 'baby': '👶',
    # family
    'family': '👨‍👩‍👧', 'father': '👨', 'mother': '👩', 'dad': '👨', 'mum': '👩', 'grandfather': '👴', 'grandpa': '👴',
    'grandmother': '👵', 'grandma': '👵', 'love': '❤️', 'home': '🏡',
    # school
    'school': '🏫', 'book': '📕', 'notebook': '📓', 'pen': '🖊️', 'pencil': '✏️', 'ruler': '📏', 'crayon': '🖍️',
    'schoolbag': '🎒', 'bag': '🎒', 'chair': '🪑', 'computer': '💻', 'scissors': '✂️', 'paper': '📄',
    # actions
    'read': '📖', 'write': '✍️', 'speak': '🗣️', 'sing': '🎤', 'dance': '💃', 'swim': '🏊', 'run': '🏃', 'ride': '🚴',
    'sleep': '🛌', 'cook': '🍳', 'walk': '🚶', 'cry': '😭', 'laugh': '😂', 'smile': '😊', 'wash': '🧼', 'brush': '🪥',
    'climb': '🧗', 'count': '🔢', 'look': '👀', 'see': '👀', 'clean': '🧹', 'have breakfast': '🥣', 'wake up': '⏰',
    'get up': '⏰', 'celebrate': '🥳', 'eat': '😋',
    # body
    'face': '🙂', 'eye': '👁️', 'ear': '👂', 'nose': '👃', 'mouth': '👄', 'tooth': '🦷', 'teeth': '🦷', 'arm': '💪',
    'hand': '✋', 'finger': '☝️', 'leg': '🦵', 'foot': '🦶', 'feet': '🦶',
    # feelings
    'happy': '😀', 'sad': '😢', 'angry': '😠', 'scared': '😨', 'afraid': '😨', 'tired': '😩', 'sleepy': '😪',
    'excited': '🤩', 'surprised': '😲', 'worried': '😟', 'like': '👍', 'good': '👍', 'bad': '👎',
    # toys & hobbies
    'doll': '🪆', 'ball': '⚽', 'car': '🚗', 'robot': '🤖', 'kite': '🪁', 'teddy bear': '🧸', 'puzzle': '🧩',
    'train': '🚂', 'plane': '✈️', 'boat': '⛵', 'yo-yo': '🪀', 'gift': '🎁', 'present': '🎁', 'game': '🎮',
    'football': '⚽', 'basketball': '🏀', 'badminton': '🏸', 'chess': '♟️', 'volleyball': '🏐', 'tent': '⛺',
    # animals
    'cat': '🐱', 'dog': '🐶', 'bird': '🐦', 'fish': '🐟', 'rabbit': '🐰', 'mouse': '🐭', 'duck': '🦆', 'chicken': '🐔',
    'hen': '🐔', 'cow': '🐄', 'pig': '🐷', 'monkey': '🐒', 'elephant': '🐘', 'tiger': '🐯', 'zebra': '🦓', 'lion': '🦁',
    'turtle': '🐢', 'snail': '🐌', 'squirrel': '🐿️', 'bee': '🐝', 'kitten': '🐈', 'goat': '🐐', 'fox': '🦊',
    'horse': '🐴', 'butterfly': '🦋', 'zebu': '🐂', 'frog': '🐸', 'bear': '🐻', 'sheep': '🐑',
    # food & drinks
    'water': '💧', 'milk': '🥛', 'juice': '🧃', 'tea': '🍵', 'coffee': '☕', 'rice': '🍚', 'bread': '🍞', 'cake': '🍰',
    'egg': '🥚', 'meat': '🍖', 'soup': '🍲', 'noodle': '🍜', 'noodles': '🍜', 'sandwich': '🥪', 'apple': '🍎',
    'banana': '🍌', 'cookie': '🍪', 'cookies': '🍪', 'candy': '🍬', 'pizza': '🍕', 'popcorn': '🍿', 'ice cream': '🍦',
    'nuts': '🥜', 'yams': '🍠', 'lollipop': '🍭', 'pasta': '🍝', 'chips': '🍟', 'carrot': '🥕', 'grapes': '🍇',
    'grape': '🍇', 'cherry': '🍒', 'yogurt': '🥣',
    # fruits
    'lemon': '🍋', 'mango': '🥭', 'watermelon': '🍉', 'strawberry': '🍓', 'pineapple': '🍍', 'coconut': '🥥',
    'peach': '🍑', 'pear': '🍐',
    # clothes
    'shirt': '👔', 'T-shirt': '👕', 'dress': '👗', 'trousers': '👖', 'jeans': '👖', 'shorts': '🩳', 'jacket': '🧥',
    'coat': '🧥', 'hat': '👒', 'cap': '🧢', 'shoes': '👟', 'socks': '🧦', 'sandals': '🩴', 'glasses': '👓',
    'umbrella': '☂️',
    # weather & nature
    'sunny': '☀️', 'sun': '☀️', 'rainy': '🌧️', 'rain': '🌧️', 'cloudy': '☁️', 'cloud': '☁️', 'windy': '🌬️',
    'wind': '🌬️', 'snowy': '❄️', 'snow': '❄️', 'hot': '🥵', 'cold': '🥶', 'storm': '⛈️', 'rainbow': '🌈',
    'tree': '🌳', 'flower': '🌸', 'leaf': '🍃', 'moon': '🌙', 'star': '⭐', 'mountain': '⛰️', 'sea': '🌊',
    # home
    'house': '🏠', 'bedroom': '🛏️', 'bed': '🛏️', 'living room': '🛋️', 'sofa': '🛋️', 'bathroom': '🛁', 'bath': '🛁',
    'door': '🚪', 'window': '🪟', 'wall': '🧱', 'lamp': '💡', 'television': '📺', 'TV': '📺', 'picture': '🖼️',
    'clock': '🕐', 'key': '🔑', 'spoon': '🥄', 'plate': '🍽️', 'fork': '🍴', 'teapot': '🫖', 'box': '📦', 'locks': '🔒',
    # places & transport
    'park': '🏞️', 'library': '📚', 'hospital': '🏥', 'supermarket': '🛒', 'shop': '🏪', 'cinema': '🎬',
    'museum': '🏛️', 'bank': '🏦', 'bridge': '🌉', 'farm': '🚜', 'beach': '🏖️', 'road': '🛣️', 'city': '🏙️',
    'village': '🏘️', 'bus stop': '🚏', 'bus': '🚌', 'bicycle': '🚲', 'bike': '🚲', 'motorbike': '🏍️', 'ship': '🚢',
    'taxi': '🚕', 'truck': '🚚', 'van': '🚐', 'ambulance': '🚑',
    # festivals
    'birthday': '🎂', 'party': '🎉', 'Christmas': '🎄', 'New Year': '🎆', 'Tet': '🧧', 'lantern': '🏮',
    # jobs
    'doctor': '🧑‍⚕️', 'nurse': '👩‍⚕️', 'farmer': '🧑‍🌾', 'chef': '🧑‍🍳', 'singer': '🧑‍🎤', 'dancer': '💃',
    'pilot': '🧑‍✈️', 'police officer': '👮', 'worker': '👷', 'firefighter': '🧑‍🚒',
}
SWATCH_EXTRA = {'grey': '#9CA3AF', 'gold': '#D4AF37', 'silver': '#C0C4CC'}
GLYPH_EXTRA = {'zero': '0', 'sixteen': '16', 'seventeen': '17', 'fourteen': '14', 'nineteen': '19'}
# Words that may look or mean the same; never offered together as options.
CONFUSABLE_GROUPS = [
    ['hello', 'hi'], ['goodbye', 'bye'], ['father', 'dad', 'parents'], ['mother', 'mum', 'parents'],
    ['grandfather', 'grandpa', 'old'], ['grandmother', 'grandma', 'old'], ['bag', 'schoolbag'], ['ball', 'football'],
    ['bike', 'bicycle', 'ride'], ['gift', 'present', 'birthday', 'party'], ['hen', 'chicken'], ['cat', 'kitten'],
    ['noodle', 'noodles'], ['cookie', 'cookies'], ['grape', 'grapes'], ['trousers', 'jeans'], ['jacket', 'coat'],
    ['sun', 'sunny', 'hot'], ['rain', 'rainy'], ['cloud', 'cloudy'], ['snow', 'snowy', 'cold'], ['wind', 'windy'],
    ['bed', 'bedroom', 'sleep'], ['sofa', 'living room'], ['bath', 'bathroom', 'wash'], ['TV', 'television', 'watch'],
    ['tooth', 'teeth', 'brush'], ['foot', 'feet', 'walk'], ['scared', 'afraid', 'worried'], ['house', 'home'],
    ['look', 'see'], ['cake', 'birthday'], ['doctor', 'nurse', 'hospital'], ['dance', 'dancer'], ['sing', 'singer'],
    ['like', 'good', 'love'], ['smile', 'happy', 'face'], ['cow', 'zebu'], ['boy', 'child', 'brother', 'son'],
    ['girl', 'sister', 'daughter'], ['ship', 'boat'], ['tired', 'sleepy'], ['wake up', 'get up'],
    ['teacher', 'student', 'school'], ['bus', 'bus stop'], ['eat', 'hungry', 'food'], ['drink', 'thirsty'],
    ['plate', 'eat'], ['moon', 'night'], ['star', 'night'], ['farm', 'farmer'], ['chef', 'cook'],
    ['happy', 'excited', 'smile', 'good'], ['sad', 'cry', 'worried'], ['laugh', 'happy', 'funny'], ['angry', 'bad'],
    ['clock', 'time', 'wake up'], ['library', 'book', 'read'], ['school', 'classroom', 'student'],
]
UNCOUNTABLE = {'water', 'milk', 'juice', 'tea', 'coffee', 'rice', 'bread', 'meat', 'soup', 'food', 'fruit', 'jam',
               'jelly', 'yogurt', 'pasta', 'popcorn', 'ice cream', 'sand', 'snow', 'rain', 'hair', 'paper', 'glue',
               'homework', 'weather', 'wind', 'music', 'chess', 'badminton', 'football', 'basketball', 'volleyball',
               'family', 'love', 'breakfast', 'transport', 'clothes', 'morning', 'evening', 'night', 'afternoon',
               'candy', 'fish', 'chicken'}
PLURAL_ONLY = {'shoes', 'socks', 'shorts', 'jeans', 'trousers', 'glasses', 'scissors', 'grapes', 'noodles', 'nuts',
               'chips', 'cookies', 'yams', 'locks', 'mops', 'teeth', 'feet', 'children', 'clothes', 'sandals', 'parents',
               'people'}
IRREGULAR_PLURAL = {'mouse': 'mice', 'foot': 'feet', 'tooth': 'teeth', 'child': 'children', 'fish': 'fish',
                    'sheep': 'sheep', 'leaf': 'leaves', 'knife': 'knives', 'man': 'men', 'woman': 'women',
                    'person': 'people', 'police officer': 'police officers', 'teddy bear': 'teddy bears'}

# Old hand-written topics -> new topic ids.
BASE_TOPIC_MAP = {'nature': 'weather'}
FRUIT_WORDS = {'apple', 'banana', 'grapes', 'cherry', 'orange', 'lemon', 'mango'}
# Words seen in the Global Success / TEST 3 practice papers that the two PDFs do not list.
SUPPLEMENT = {
    'animals': [('kitten', 'mèo con'), ('goat', 'con dê'), ('fox', 'con cáo'), ('horse', 'con ngựa'),
                ('butterfly', 'con bướm'), ('zebu', 'con bò u'), ('frog', 'con ếch'), ('bear', 'con gấu'),
                ('sheep', 'con cừu')],
    'food': [('yogurt', 'sữa chua'), ('jelly', 'thạch'), ('nuts', 'các loại hạt'), ('yams', 'khoai lang'),
             ('lollipop', 'kẹo mút'), ('pasta', 'mì Ý'), ('chips', 'khoai tây chiên'), ('cookies', 'bánh quy'),
             ('pizza', 'bánh pizza'), ('popcorn', 'bỏng ngô'), ('ice cream', 'kem'), ('candy', 'kẹo')],
    'home': [('spoon', 'cái thìa'), ('plate', 'cái đĩa'), ('fork', 'cái nĩa'), ('pot', 'cái nồi'),
             ('teapot', 'ấm trà'), ('box', 'cái hộp'), ('blanket', 'cái chăn'), ('locks', 'ổ khóa'),
             ('mops', 'cây lau nhà'), ('gate', 'cái cổng'), ('clock', 'đồng hồ'), ('key', 'chìa khóa')],
    'places': [('road', 'con đường'), ('village', 'làng quê'), ('playground', 'sân chơi')],
    'transport': [('van', 'xe tải nhỏ'), ('ship', 'tàu thủy')],
    'hobbies': [('volleyball', 'bóng chuyền'), ('tent', 'cái lều'), ('kite', 'cái diều')],
    'school': [('quiz', 'câu đố'), ('crayon', 'bút sáp màu')],
    'toys': [('yo-yo', 'con quay yo-yo'), ('boat', 'con thuyền'), ('bike', 'xe đạp')],
}
TOPIC_ORDER = ['greetings', 'numbers', 'colors', 'family', 'school', 'classroom', 'body', 'feelings', 'toys',
               'animals', 'food', 'fruits', 'clothes', 'weather', 'daily', 'home', 'places', 'transport', 'hobbies',
               'festivals', 'actions', 'adjectives', 'prepositions', 'time', 'jobs', 'expressions']


def plural(word: str) -> str:
    if word in IRREGULAR_PLURAL:
        return IRREGULAR_PLURAL[word]
    if word in PLURAL_ONLY:
        return word
    if re.search(r'(s|x|z|ch|sh)$', word):
        return word + 'es'
    if re.search(r'[^aeiou]y$', word):
        return word[:-1] + 'ies'
    return word + 's'


def ascii_sentence(text: str) -> bool:
    return bool(re.fullmatch(r"[A-Z][A-Za-z0-9 ,'’!?.-]+[.?!]", text))


def sentence_level(text: str) -> int:
    hard = re.search(r"\b(there (is|are)|his|her|their|can't|cannot|doesn't|don't|isn't|aren't|has|does|"
                     r"\w+ing|on (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)|at \w+ o'clock|"
                     r"under|behind|next to|between|in front of|opposite)\b", text, re.I)
    return 2 if hard or len(text.split()) > 7 else 1


def build_vocab(base: dict) -> dict:
    doc = parse_vocab()
    topics: dict[str, list[dict]] = {topic_id: [] for topic_id in TOPIC_ORDER}

    def add(topic_id: str, entry: dict):
        words = topics[topic_id]
        existing = next((w for w in words if w['english'].lower() == entry['english'].lower()), None)
        if existing:
            for key in ('swatch', 'glyph'):
                if entry.get(key) and not existing.get(key):
                    existing[key] = entry[key]
            return
        words.append(entry)

    for topic_id, entries in doc.items():
        for entry in entries:
            if entry['english']:
                add(topic_id, entry)
    for topic in base['topics']:
        for word in topic['words']:
            target = BASE_TOPIC_MAP.get(topic['id'], topic['id'])
            if topic['id'] == 'food' and word['english'] in FRUIT_WORDS:
                target = 'fruits'
            add(target, {'english': word['english'], 'vietnamese': word['vietnamese'], 'swatch': word['swatch'], 'glyph': word['glyph']})
    for topic_id, words in SUPPLEMENT.items():
        for english, vietnamese in words:
            add(topic_id, {'english': english, 'vietnamese': vietnamese})

    digits = {w['english']: w['glyph'] for t in base['topics'] for w in t['words'] if w['glyph']}
    swatches = {w['english']: w['swatch'] for t in base['topics'] for w in t['words'] if w['swatch']}
    numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
               'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
    for topic_id, words in topics.items():
        for word in words:
            english = word['english']
            if topic_id == 'numbers' and english in numbers:
                word['glyph'] = str(numbers.index(english))
            elif topic_id == 'colors' and (english in swatches or english in SWATCH_EXTRA):
                word['swatch'] = swatches.get(english) or SWATCH_EXTRA[english]
            elif english in digits and topic_id == 'colors':
                word['glyph'] = digits[english]
            elif english in EMOJI and not word.get('swatch'):
                word['emoji'] = EMOJI[english]
            for key in ('swatch', 'glyph'):
                if not word.get(key):
                    word.pop(key, None)
            noun = 'noun' in word.get('pos', 'noun') or not word.get('pos')
            if word.get('emoji') and noun and english not in UNCOUNTABLE and topic_id not in ('feelings', 'actions', 'daily', 'weather', 'greetings'):
                word['countable'] = english not in PLURAL_ONLY
                word['plural'] = plural(english)
            for key in ('ipa', 'pos', 'example', 'exampleVi'):
                if not word.get(key):
                    word.pop(key, None)

    patterns: dict[str, list[str]] = {topic_id: [] for topic_id in TOPIC_ORDER}
    for topic in base['topics']:
        target = BASE_TOPIC_MAP.get(topic['id'], topic['id'])
        patterns[target].extend(topic['patterns'])
    for topic_id, words in topics.items():
        if len(patterns[topic_id]) < 4:
            for word in words:
                example = word.get('example', '')
                if ascii_sentence(example) and example not in patterns[topic_id] and len(patterns[topic_id]) < 5:
                    patterns[topic_id].append(example)

    # Sentence pool: examples, patterns (split dialogue lines), rearrange answers from the workbook.
    pool: dict[str, dict] = {}

    def add_sentence(topic_id: str, text: str, source: str):
        text = re.sub(r'\s+', ' ', text.replace('’', "'")).strip()
        if not ascii_sentence(text) or not 3 <= len(text.split()) <= 9 or text in pool:
            return
        pool[text] = {'topicId': topic_id, 'text': text, 'level': sentence_level(text), 'source': source}

    for topic_id, words in topics.items():
        for word in words:
            if word.get('example'):
                add_sentence(topic_id, word['example'], 'vocab')
    for topic_id, items in patterns.items():
        for pattern in items:
            for part in re.split(r'\s*–\s*', pattern):
                add_sentence(topic_id, part, 'pattern')
    for item in base['reorders']:
        add_sentence(BASE_TOPIC_MAP.get(item['topicId'], item['topicId']), item['sentence'], 'reorder')

    fills = [{**item, 'topicId': BASE_TOPIC_MAP.get(item['topicId'], item['topicId'])} for item in base['sentences']]
    return {
        'topics': [{'id': topic_id, 'words': topics[topic_id], 'patterns': patterns[topic_id]} for topic_id in TOPIC_ORDER],
        'sentences': list(pool.values()),
        'fills': fills,
        'confusable': CONFUSABLE_GROUPS,
    }


# ---------------------------------------------------------------------------
# Workbook PDF -> multiple-choice bank aligned with the answer key
# ---------------------------------------------------------------------------
LESSON = re.compile(r'^Bài (\d+)\.\s*(.*)$')
INSTRUCTION = re.compile(r'^(Choose|Complete|Rearrange|Match|Fill|Read|Look|Find|Circle|Write|Put|Answer|Listen|Select|Pick|Correct|Unscramble|Order|Make|Tick|Underline|Change|Give|Sort|Classify|Spell|Use)\b', re.I)
OPTION = re.compile(r'^([A-D])[.)]\s*(.*)$')
NUMBERED = re.compile(r'^\d+\.\s')
GRAMMAR_TITLE = re.compile(r'Verb|Have|This|These|Plural|Possessive|His|Can|Question|Preposition|Imperative|Present|Grammar|Mistake|Correction|Sentence|Trap|Transformation|Building|Error', re.I)
DIALOGUE_TITLE = re.compile(r'Dialogue|Response|Conversation', re.I)


def classify(title: str, instruction: str, stem: str, options: list[str]) -> str:
    text = instruction.lower()
    if 'passage' in text or re.search(r'Reading|Cloze|Passage', title) or options in (['True', 'False'],):
        return 'reading'
    if any(k in text for k in ('odd one out', 'different', 'belongs to the group')):
        return 'odd'
    if 'beginning sound' in text or 'ending sound' in text or 'Phonics' in title:
        return 'phonics'
    if 'incorrect word' in text or 'wrong word' in text:
        return 'mistake'
    if 'sentence' in text and 'complete' not in text or 'correct question' in text:
        return 'sentence'
    looks_like_word = not stem or '_' in stem
    if ('spelling' in text or 'missing letter' in text or 'complete the word' in text or 'Spelling' in title or 'Alphabet' in title) and looks_like_word:
        return 'spelling'
    if DIALOGUE_TITLE.search(title) or re.search(r'\bA:|\bB:', stem):
        return 'dialogue'
    if all(o.endswith(('.', '?', '!')) and len(o.split()) >= 3 for o in options):
        return 'dialogue' if stem.endswith('?') else 'sentence'
    if GRAMMAR_TITLE.search(title):
        return 'grammar'
    return 'vocab'


def build_bank() -> tuple[list[dict], list[str], Counter]:
    lines = [line for line in pdf_lines('200')]
    body_start = next(i for i, line in enumerate(lines) if LESSON.match(line) and '....' not in line)
    key_start = next(i for i, line in enumerate(lines) if line == 'Đáp án' and i > body_start)
    lessons: dict[int, dict] = {}
    current = None
    instruction = ''
    stem: list[str] = []
    i = body_start
    while i < key_start:
        line = lines[i]
        match = LESSON.match(line)
        if match:
            current = {'n': int(match.group(1)), 'title': match.group(2).strip(), 'items': [], 'intro': []}
            lessons[current['n']] = current
            instruction, stem = '', []
            i += 1
            continue
        option = OPTION.match(line)
        if current and option and option.group(1) == 'A':
            options, j = [], i
            for letter in 'ABCD':
                m = OPTION.match(lines[j]) if j < key_start else None
                if not m or m.group(1) != letter:
                    break
                options.append(m.group(2).strip())
                j += 1
                # Option text wrapped onto the next line (lowercase continuation of a long option).
                while j < key_start and len(options[-1].split()) >= 3 and re.match(r'^[a-z]', lines[j]) and not OPTION.match(lines[j]):
                    options[-1] += ' ' + lines[j]
                    j += 1
            if len(options) >= 2:
                numbered = [k for k, s in enumerate(stem) if NUMBERED.match(s)]
                if len(numbered) > 1 or (numbered and numbered[0] > 0 and not current['items']):
                    current['intro'].extend(stem[:numbered[-1]])
                    stem = stem[numbered[-1]:]
                current['items'].append({'instruction': instruction, 'stem': stem, 'options': options})
                stem = []
                i = j
                continue
        if current and INSTRUCTION.match(line) and line.endswith(('.', ':')) and len(line) < 90:
            instruction, stem = line, []
            i += 1
            continue
        if current:
            stem.append(line)
        i += 1

    keys: dict[int, list[str]] = {}
    key = None
    for line in lines[key_start + 1:]:
        m = re.match(r'^Bài (\d+)\s*$', line)
        if m:
            key = int(m.group(1))
            keys[key] = []
            continue
        m = re.match(r'^(\d+)\.\s*(.*)$', line)
        if m and key is not None:
            keys[key].append(m.group(2).strip())
        elif key is not None and keys[key]:
            keys[key][-1] += ' ' + line

    bank: list[dict] = []
    sentences: list[str] = []
    report: Counter = Counter()
    for n, lesson in sorted(lessons.items()):
        answers = keys.get(n, [])
        letters = [a[0] for a in answers if re.fullmatch(r'[A-D](\s*\(.*\))?', a)]
        for a in answers:
            a = a.replace('’', "'")
            if ascii_sentence(a) and 3 <= len(a.split()) <= 9 and 'Sample' not in a:
                sentences.append(a)
        if len(letters) != len(lesson['items']):
            report['skipped_lessons'] += 1
            continue
        passage = re.sub(r'\s+', ' ', ' '.join(re.sub(r'^\d+\.\s*', '', s) for s in lesson['intro'])).strip()
        for index, (item, letter) in enumerate(zip(lesson['items'], letters)):
            stem_text = re.sub(r'^\d+\.\s*', '', ' '.join(item['stem'])).strip()
            stem_text = re.sub(r'_{2,}', '___', stem_text).replace('’', "'")
            options = [re.sub(r'\s+', ' ', o).replace('’', "'") for o in item['options']]
            answer = 'ABCD'.index(letter)
            if answer >= len(options) or len(set(options)) != len(options):
                report['bad_items'] += 1
                continue
            kind = classify(lesson['title'], item['instruction'], stem_text, options)
            entry = {'id': f'b{n}-{index + 1}', 'lesson': n, 'title': lesson['title'], 'kind': kind,
                     'instruction': item['instruction'], 'stem': stem_text, 'options': options, 'answer': answer}
            if kind == 'reading' and passage:
                entry['passage'] = passage
            bank.append(entry)
            report[kind] += 1
        report['lessons'] += 1
    return bank, sentences, report


def main():
    base = json.loads((Path(__file__).parent / 'base.json').read_text(encoding='utf-8'))
    vocab = build_vocab(base)
    bank, rearranged, report = build_bank()
    known = {s['text'] for s in vocab['sentences']}
    for sentence in rearranged:
        if sentence not in known and 3 <= len(sentence.split()) <= 9:
            vocab['sentences'].append({'topicId': 'mixed', 'text': sentence, 'level': sentence_level(sentence), 'source': 'workbook'})
            known.add(sentence)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'vocab.json').write_text(json.dumps(vocab, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    (OUT / 'bank.json').write_text(json.dumps(bank, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    words = sum(len(t['words']) for t in vocab['topics'])
    pictured = sum(1 for t in vocab['topics'] for w in t['words'] if w.get('emoji') or w.get('swatch') or w.get('glyph'))
    print(f"vocab: {len(vocab['topics'])} topics, {words} words ({pictured} with pictures), {len(vocab['sentences'])} sentences, {len(vocab['fills'])} fill items")
    print(f'bank: {len(bank)} items', dict(report))


if __name__ == '__main__':
    main()
