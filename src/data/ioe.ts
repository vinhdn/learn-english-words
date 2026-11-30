import {
  Angry, Apple, Armchair, Cat, Dog, Baby, Backpack, Banana, Bath, BedDouble, Bike, Bird, BookOpen, Bot,
  Cake, Candy, Car, Carrot, ChefHat, Cherry, Clock, Cloud, CloudRain, Cookie, CupSoda, DoorOpen, Ear, Egg,
  Eraser, Eye, Fish, Flower, Footprints, Frown, Gift, GlassWater, Glasses, GraduationCap, Grape, Hand,
  House, IceCreamCone, Key, LampDesk, Leaf, Milk, Moon, Mountain, Music, NotebookPen, Paintbrush,
  Palette, PenLine, Pencil, Pizza, Plane, Popcorn, Presentation, Puzzle, Rabbit, Rainbow, Rat, Ruler,
  Sailboat, Scissors, Shirt, Smile, Snail, Snowflake, Sofa, Squirrel, Star, Sun, TrainFront, TreeDeciduous,
  Turtle, Tv, Umbrella, UsersRound, Utensils, Volleyball, Waves, Wind, Hash, Shapes,
  Store, TreePalm, Tractor, ShoppingCart, Hospital, Library, Clapperboard, Bus, Stethoscope, MicVocal,
  CalendarDays, Calendar, Sunset,
  type LucideIcon,
} from 'lucide-react'

export interface IoeVisual {
  icon?: LucideIcon
  swatch?: string
  glyph?: string
}

export interface IoeWord {
  english: string
  vietnamese: string
  visual?: IoeVisual
}

export interface IoeTopic {
  id: string
  title: string
  english: string
  icon: LucideIcon
  color: string
  words: IoeWord[]
  patterns: string[]
}

export interface IoeSentence {
  topicId: string
  text: string
  answer: string
  options: string[]
  hint: string
  /** 2 = harder item used mainly in the commune-level (cấp xã) mock exam. */
  level?: 1 | 2
}

export interface IoeReorder {
  topicId: string
  sentence: string
  level?: 1 | 2
}

const word = (english: string, vietnamese: string, visual?: IoeVisual): IoeWord => ({ english, vietnamese, visual })
const icon = (value: LucideIcon): IoeVisual => ({ icon: value })

export const IOE_TOPICS: IoeTopic[] = [
  {
    id: 'greetings',
    title: 'Chào hỏi & làm quen',
    english: 'Hello & Friends',
    icon: Hand,
    color: '#2563EB',
    words: [
      word('hello', 'xin chào'), word('goodbye', 'tạm biệt'), word('name', 'tên'),
      word('friend', 'bạn', icon(UsersRound)), word('teacher', 'giáo viên', icon(GraduationCap)),
      word('boy', 'bạn trai'), word('girl', 'bạn gái'), word('morning', 'buổi sáng', icon(Sun)),
      word('night', 'buổi tối', icon(Moon)), word('please', 'làm ơn'), word('sorry', 'xin lỗi'), word('thanks', 'cảm ơn'),
    ],
    patterns: ['Hello, I’m Mai.', 'What’s your name? – My name is Nam.', 'How old are you? – I’m seven.', 'Nice to meet you.', 'Goodbye. See you later.'],
  },
  {
    id: 'colors',
    title: 'Màu sắc & hình khối',
    english: 'Colours & Shapes',
    icon: Palette,
    color: '#DB2777',
    words: [
      word('red', 'màu đỏ', { swatch: '#DC2626' }), word('blue', 'xanh dương', { swatch: '#2563EB' }),
      word('yellow', 'màu vàng', { swatch: '#FACC15' }), word('green', 'xanh lá', { swatch: '#16A34A' }),
      word('pink', 'màu hồng', { swatch: '#EC4899' }), word('orange', 'màu cam', { swatch: '#F97316' }),
      word('purple', 'màu tím', { swatch: '#7C3AED' }), word('brown', 'màu nâu', { swatch: '#92400E' }),
      word('black', 'màu đen', { swatch: '#111827' }), word('white', 'màu trắng', { swatch: '#F8FAFC' }),
      word('circle', 'hình tròn', { glyph: '●' }), word('square', 'hình vuông', { glyph: '■' }),
      word('triangle', 'hình tam giác', { glyph: '▲' }),
    ],
    patterns: ['What colour is it? – It’s red.', 'My bag is blue.', 'I like green.', 'It is a big circle.'],
  },
  {
    id: 'numbers',
    title: 'Số đếm 1 – 20',
    english: 'Numbers',
    icon: Hash,
    color: '#0EA5E9',
    words: [
      ['one', 'một', 1], ['two', 'hai', 2], ['three', 'ba', 3], ['four', 'bốn', 4], ['five', 'năm', 5],
      ['six', 'sáu', 6], ['seven', 'bảy', 7], ['eight', 'tám', 8], ['nine', 'chín', 9], ['ten', 'mười', 10],
      ['eleven', 'mười một', 11], ['twelve', 'mười hai', 12], ['thirteen', 'mười ba', 13], ['fifteen', 'mười lăm', 15],
      ['eighteen', 'mười tám', 18], ['twenty', 'hai mươi', 20],
    ].map(([english, vietnamese, value]) => word(String(english), String(vietnamese), { glyph: String(value) })),
    patterns: ['How many apples? – Five apples.', 'How old are you? – I’m eight.', 'I can count to twenty.'],
  },
  {
    id: 'family',
    title: 'Gia đình',
    english: 'My Family',
    icon: UsersRound,
    color: '#F59E0B',
    words: [
      word('mother', 'mẹ'), word('father', 'bố'), word('mum', 'mẹ (thân mật)'), word('dad', 'bố (thân mật)'),
      word('sister', 'chị/em gái'), word('brother', 'anh/em trai'), word('grandma', 'bà'), word('grandpa', 'ông'),
      word('baby', 'em bé', icon(Baby)), word('family', 'gia đình', icon(UsersRound)), word('uncle', 'chú/bác'), word('aunt', 'cô/dì'),
    ],
    patterns: ['Who is she? – She is my mother.', 'Who is he? – He is my brother.', 'This is my family.', 'I love my grandma.'],
  },
  {
    id: 'school',
    title: 'Trường lớp & đồ dùng',
    english: 'At School',
    icon: Backpack,
    color: '#16A34A',
    words: [
      word('pen', 'bút mực', icon(PenLine)), word('pencil', 'bút chì', icon(Pencil)), word('ruler', 'thước kẻ', icon(Ruler)),
      word('eraser', 'cục tẩy', icon(Eraser)), word('book', 'quyển sách', icon(BookOpen)), word('bag', 'cặp sách', icon(Backpack)),
      word('notebook', 'quyển vở', icon(NotebookPen)), word('board', 'bảng', icon(Presentation)), word('scissors', 'cái kéo', icon(Scissors)),
      word('crayon', 'bút sáp màu'), word('desk', 'bàn học'), word('classroom', 'lớp học'), word('school', 'trường học'),
    ],
    patterns: ['This is my pencil.', 'Open your book, please.', 'Close your book, please.', 'May I come in?', 'Look at the board.'],
  },
  {
    id: 'toys',
    title: 'Đồ chơi & sân chơi',
    english: 'Toys & Playground',
    icon: Puzzle,
    color: '#7C3AED',
    words: [
      word('ball', 'quả bóng', icon(Volleyball)), word('bike', 'xe đạp', icon(Bike)), word('car', 'ô tô', icon(Car)),
      word('robot', 'người máy', icon(Bot)), word('puzzle', 'trò xếp hình', icon(Puzzle)), word('train', 'tàu hỏa', icon(TrainFront)),
      word('plane', 'máy bay', icon(Plane)), word('boat', 'con thuyền', icon(Sailboat)), word('gift', 'món quà', icon(Gift)),
      word('doll', 'búp bê'), word('kite', 'cái diều'), word('yo-yo', 'con quay yo-yo'), word('slide', 'cầu trượt'), word('swing', 'xích đu'),
    ],
    patterns: ['I have a kite.', 'Let’s play with the ball.', 'This is my robot.', 'I can ride a bike.'],
  },
  {
    id: 'animals',
    title: 'Con vật',
    english: 'Animals',
    icon: Rabbit,
    color: '#B45309',
    words: [
      word('cat', 'con mèo', icon(Cat)), word('dog', 'con chó', icon(Dog)), word('bird', 'con chim', icon(Bird)), word('fish', 'con cá', icon(Fish)),
      word('rabbit', 'con thỏ', icon(Rabbit)), word('turtle', 'con rùa', icon(Turtle)), word('snail', 'con ốc sên', icon(Snail)),
      word('squirrel', 'con sóc', icon(Squirrel)), word('mouse', 'con chuột', icon(Rat)), word('bee', 'con ong'),
      word('duck', 'con vịt'), word('hen', 'con gà mái'), word('cow', 'con bò'), word('pig', 'con lợn'),
      word('monkey', 'con khỉ'), word('elephant', 'con voi'), word('tiger', 'con hổ'), word('zebra', 'ngựa vằn'), word('lion', 'sư tử'),
    ],
    patterns: ['It is a monkey.', 'I can see a zebra.', 'The duck is in the river.', 'Look at the elephant. It is big.'],
  },
  {
    id: 'food',
    title: 'Đồ ăn & đồ uống',
    english: 'Food & Drinks',
    icon: Apple,
    color: '#DC2626',
    words: [
      word('apple', 'quả táo', icon(Apple)), word('banana', 'quả chuối', icon(Banana)), word('grapes', 'quả nho', icon(Grape)),
      word('cherry', 'quả anh đào', icon(Cherry)), word('carrot', 'củ cà rốt', icon(Carrot)), word('cake', 'bánh ngọt', icon(Cake)),
      word('cookie', 'bánh quy', icon(Cookie)), word('candy', 'kẹo', icon(Candy)), word('egg', 'quả trứng', icon(Egg)),
      word('pizza', 'bánh pizza', icon(Pizza)), word('popcorn', 'bỏng ngô', icon(Popcorn)), word('ice cream', 'kem', icon(IceCreamCone)),
      word('milk', 'sữa', icon(Milk)), word('water', 'nước', icon(GlassWater)), word('juice', 'nước ép', icon(CupSoda)),
      word('bread', 'bánh mì'), word('rice', 'cơm'), word('noodles', 'mì'), word('jam', 'mứt'),
    ],
    patterns: ['I like apples.', 'I want some milk.', 'Do you like pizza? – Yes, I do.', 'Have some cake!'],
  },
  {
    id: 'body',
    title: 'Cơ thể',
    english: 'My Body',
    icon: Smile,
    color: '#EC4899',
    words: [
      word('eye', 'mắt', icon(Eye)), word('ear', 'tai', icon(Ear)), word('hand', 'bàn tay', icon(Hand)), word('foot', 'bàn chân', icon(Footprints)),
      word('head', 'cái đầu'), word('nose', 'cái mũi'), word('mouth', 'cái miệng'), word('hair', 'tóc'),
      word('face', 'khuôn mặt', icon(Smile)), word('leg', 'chân'), word('arm', 'cánh tay'), word('teeth', 'răng'),
    ],
    patterns: ['Touch your nose.', 'This is my mouth.', 'I have two eyes.', 'Clap your hands.'],
  },
  {
    id: 'clothes',
    title: 'Quần áo',
    english: 'Clothes',
    icon: Shirt,
    color: '#0D9488',
    words: [
      word('shirt', 'áo sơ mi', icon(Shirt)), word('glasses', 'kính', icon(Glasses)), word('umbrella', 'cái ô', icon(Umbrella)),
      word('shorts', 'quần soóc'), word('shoes', 'đôi giày'), word('hat', 'cái mũ'), word('dress', 'váy liền'), word('skirt', 'chân váy'),
      word('socks', 'tất'), word('jacket', 'áo khoác'), word('T-shirt', 'áo phông'), word('jeans', 'quần bò'),
    ],
    patterns: ['I like my shirt.', 'These are my shoes.', 'She has a red dress.', 'Put on your hat.'],
  },
  {
    id: 'home',
    title: 'Nhà cửa & phòng',
    english: 'My House',
    icon: House,
    color: '#9333EA',
    words: [
      word('house', 'ngôi nhà', icon(House)), word('bed', 'cái giường', icon(BedDouble)), word('chair', 'cái ghế', icon(Armchair)),
      word('door', 'cửa ra vào', icon(DoorOpen)), word('lamp', 'đèn bàn', icon(LampDesk)), word('sofa', 'ghế sô-pha', icon(Sofa)),
      word('bath', 'bồn tắm', icon(Bath)), word('TV', 'ti vi', icon(Tv)), word('clock', 'đồng hồ', icon(Clock)), word('key', 'chìa khóa', icon(Key)),
      word('kitchen', 'nhà bếp', icon(ChefHat)), word('table', 'cái bàn'), word('window', 'cửa sổ'), word('bedroom', 'phòng ngủ'),
    ],
    patterns: ['This is my house.', 'The cat is on the bed.', 'Where is Mum? – She is in the kitchen.', 'Open the window, please.'],
  },
  {
    id: 'nature',
    title: 'Thời tiết & thiên nhiên',
    english: 'Weather & Nature',
    icon: Sun,
    color: '#EA580C',
    words: [
      word('sun', 'mặt trời', icon(Sun)), word('moon', 'mặt trăng', icon(Moon)), word('star', 'ngôi sao', icon(Star)), word('cloud', 'đám mây', icon(Cloud)),
      word('rain', 'mưa', icon(CloudRain)), word('snow', 'tuyết', icon(Snowflake)), word('wind', 'gió', icon(Wind)),
      word('tree', 'cái cây', icon(TreeDeciduous)), word('flower', 'bông hoa', icon(Flower)), word('rainbow', 'cầu vồng', icon(Rainbow)),
      word('leaf', 'chiếc lá', icon(Leaf)), word('mountain', 'ngọn núi', icon(Mountain)), word('sea', 'biển', icon(Waves)),
      word('sand', 'cát'), word('river', 'dòng sông'), word('sunny', 'trời nắng'), word('rainy', 'trời mưa'),
    ],
    patterns: ['It is sunny today.', 'I can see a rainbow.', 'Look at the sea.', 'The flower is red.'],
  },
  {
    id: 'actions',
    title: 'Hoạt động',
    english: 'Actions',
    icon: Music,
    color: '#0284C7',
    words: [
      word('read', 'đọc', icon(BookOpen)), word('write', 'viết', icon(PenLine)), word('draw', 'vẽ', icon(Paintbrush)),
      word('sing', 'hát', icon(Music)), word('sleep', 'ngủ', icon(BedDouble)), word('swim', 'bơi', icon(Waves)),
      word('eat', 'ăn', icon(Utensils)), word('drink', 'uống', icon(GlassWater)), word('climb', 'leo, trèo'),
      word('ride', 'đạp xe/cưỡi', icon(Bike)), word('run', 'chạy'), word('jump', 'nhảy'), word('walk', 'đi bộ'),
      word('dance', 'nhảy múa'), word('fly', 'bay'), word('sit', 'ngồi'), word('stand', 'đứng'), word('play', 'chơi'),
    ],
    patterns: ['I can swim.', 'Can you dance? – Yes, I can.', 'Stand up, please.', 'Sit down, please.', 'Let’s sing a song.'],
  },
  {
    id: 'feelings',
    title: 'Cảm xúc',
    english: 'Feelings',
    icon: Smile,
    color: '#CA8A04',
    words: [
      word('happy', 'vui vẻ', icon(Smile)), word('sad', 'buồn', icon(Frown)), word('angry', 'tức giận', icon(Angry)),
      word('tired', 'mệt'), word('hungry', 'đói'), word('thirsty', 'khát'),
      word('fine', 'khỏe'), word('scared', 'sợ hãi'), word('sleepy', 'buồn ngủ'),
    ],
    patterns: ['I am happy.', 'How are you? – I’m fine, thank you.', 'I am hungry. I want some rice.', 'Are you tired? – Yes, I am.'],
  },
  {
    id: 'places',
    title: 'Nơi chốn',
    english: 'Places',
    icon: Store,
    color: '#4F46E5',
    words: [
      word('zoo', 'sở thú'), word('park', 'công viên', icon(TreePalm)), word('farm', 'nông trại', icon(Tractor)),
      word('shop', 'cửa hàng', icon(Store)), word('supermarket', 'siêu thị', icon(ShoppingCart)),
      word('hospital', 'bệnh viện', icon(Hospital)), word('library', 'thư viện', icon(Library)), word('cinema', 'rạp chiếu phim', icon(Clapperboard)),
      word('playground', 'sân chơi'), word('village', 'làng quê'), word('city', 'thành phố'), word('bus stop', 'trạm xe buýt', icon(Bus)), word('market', 'chợ'),
    ],
    patterns: ['Let’s go to the zoo.', 'Where are you? – I’m at the park.', 'I can see a cow on the farm.', 'We buy food at the supermarket.'],
  },
  {
    id: 'jobs',
    title: 'Nghề nghiệp',
    english: 'Jobs',
    icon: Stethoscope,
    color: '#0F766E',
    words: [
      word('doctor', 'bác sĩ', icon(Stethoscope)), word('nurse', 'y tá'), word('farmer', 'nông dân'), word('driver', 'tài xế'),
      word('chef', 'đầu bếp'), word('singer', 'ca sĩ', icon(MicVocal)), word('dancer', 'vũ công'), word('pilot', 'phi công'),
      word('baker', 'thợ làm bánh'), word('police officer', 'cảnh sát'), word('worker', 'công nhân'), word('firefighter', 'lính cứu hỏa'),
    ],
    patterns: ['What does your father do? – He is a doctor.', 'My mother is a nurse.', 'I want to be a pilot.', 'A farmer works on a farm.'],
  },
  {
    id: 'time',
    title: 'Ngày trong tuần & thời gian',
    english: 'Days & Time',
    icon: CalendarDays,
    color: '#BE185D',
    words: [
      word('Monday', 'thứ Hai'), word('Tuesday', 'thứ Ba'), word('Wednesday', 'thứ Tư'), word('Thursday', 'thứ Năm'),
      word('Friday', 'thứ Sáu'), word('Saturday', 'thứ Bảy'), word('Sunday', 'Chủ nhật'), word('today', 'hôm nay', icon(Calendar)),
      word('week', 'tuần'), word('birthday', 'sinh nhật'), word('afternoon', 'buổi chiều', icon(Sunset)), word('evening', 'buổi tối (chiều tối)'),
      word('time', 'thời gian'), word('month', 'tháng'),
    ],
    patterns: ['What day is it today? – It’s Monday.', 'What time is it? – It’s seven o’clock.', 'I go to school on Monday.', 'Happy birthday to you!'],
  },
]

export const IOE_SENTENCES: IoeSentence[] = [
  { topicId: 'greetings', text: 'What’s your ___? – My name is Mai.', answer: 'name', options: ['name', 'pen', 'age'], hint: 'Hỏi tên dùng “name”.' },
  { topicId: 'greetings', text: 'How ___ are you? – I’m seven.', answer: 'old', options: ['old', 'many', 'are'], hint: '“How old” hỏi tuổi.' },
  { topicId: 'greetings', text: 'Nice to ___ you.', answer: 'meet', options: ['meet', 'see', 'look'], hint: 'Câu quen thuộc: Nice to meet you.' },
  { topicId: 'greetings', text: 'Goodbye. See you ___.', answer: 'later', options: ['later', 'hello', 'good'], hint: 'See you later = hẹn gặp lại.' },
  { topicId: 'greetings', text: 'Thank ___ very much.', answer: 'you', options: ['you', 'I', 'me'], hint: 'Thank you = cảm ơn bạn.' },
  { topicId: 'colors', text: 'What ___ is it? – It’s yellow.', answer: 'colour', options: ['colour', 'name', 'old'], hint: 'Hỏi màu dùng “What colour”.' },
  { topicId: 'colors', text: 'The sky is ___.', answer: 'blue', options: ['blue', 'pink', 'black'], hint: 'Bầu trời màu xanh dương.' },
  { topicId: 'colors', text: 'The banana is ___.', answer: 'yellow', options: ['yellow', 'purple', 'blue'], hint: 'Quả chuối chín màu vàng.' },
  { topicId: 'numbers', text: 'How ___ cats? – Three cats.', answer: 'many', options: ['many', 'old', 'much'], hint: '“How many” hỏi số lượng.' },
  { topicId: 'numbers', text: 'Two and three is ___.', answer: 'five', options: ['five', 'four', 'six'], hint: '2 + 3 = 5.' },
  { topicId: 'numbers', text: 'I have ten ___.', answer: 'fingers', options: ['fingers', 'finger', 'nose'], hint: 'Nhiều hơn một thì thêm “s”.' },
  { topicId: 'family', text: 'Who is she? – She is my ___.', answer: 'sister', options: ['sister', 'brother', 'father'], hint: '“She” dùng cho nữ.' },
  { topicId: 'family', text: 'Who is he? – He is my ___.', answer: 'father', options: ['father', 'mother', 'grandma'], hint: '“He” dùng cho nam.' },
  { topicId: 'family', text: 'This ___ my family.', answer: 'is', options: ['is', 'are', 'am'], hint: '“This” đi với “is”.' },
  { topicId: 'school', text: 'Open your ___, please.', answer: 'book', options: ['book', 'cat', 'milk'], hint: 'Mở sách ra nào.' },
  { topicId: 'school', text: 'Look ___ the board.', answer: 'at', options: ['at', 'in', 'on'], hint: 'Look at = nhìn vào.' },
  { topicId: 'school', text: 'It is ___ eraser.', answer: 'an', options: ['an', 'a', 'two'], hint: 'Trước nguyên âm a, e, i, o, u dùng “an”.' },
  { topicId: 'school', text: 'It is ___ ruler.', answer: 'a', options: ['a', 'an', 'is'], hint: '“ruler” bắt đầu bằng phụ âm nên dùng “a”.' },
  { topicId: 'toys', text: 'I ___ a new kite.', answer: 'have', options: ['have', 'has', 'is'], hint: '“I” đi với “have”.' },
  { topicId: 'toys', text: 'Let’s ___ football.', answer: 'play', options: ['play', 'eat', 'sleep'], hint: 'Chơi bóng đá: play football.' },
  { topicId: 'toys', text: 'I can ___ a bike.', answer: 'ride', options: ['ride', 'drink', 'read'], hint: 'Đạp xe: ride a bike.' },
  { topicId: 'animals', text: 'Is it a dog? – No, it ___.', answer: 'isn’t', options: ['isn’t', 'is', 'can'], hint: 'Trả lời “Không” dùng isn’t.' },
  { topicId: 'animals', text: 'Is it a bird? – Yes, it ___.', answer: 'is', options: ['is', 'isn’t', 'are'], hint: 'Trả lời “Có” dùng is.' },
  { topicId: 'animals', text: 'A fish can ___.', answer: 'swim', options: ['swim', 'fly', 'run'], hint: 'Cá biết bơi.' },
  { topicId: 'animals', text: 'It is ___ elephant.', answer: 'an', options: ['an', 'a', 'the'], hint: '“elephant” bắt đầu bằng “e” nên dùng “an”.' },
  { topicId: 'food', text: 'I like ___.', answer: 'apples', options: ['apples', 'apple', 'a apple'], hint: 'Nói thích chung chung dùng số nhiều.' },
  { topicId: 'food', text: 'I want some ___. I’m thirsty.', answer: 'water', options: ['water', 'bread', 'rice'], hint: 'Khát thì uống nước.' },
  { topicId: 'food', text: 'Do you like cake? – Yes, I ___.', answer: 'do', options: ['do', 'am', 'is'], hint: 'Câu hỏi “Do you…?” trả lời “Yes, I do.”' },
  { topicId: 'body', text: 'I can see with my ___.', answer: 'eyes', options: ['eyes', 'ears', 'legs'], hint: 'Nhìn bằng mắt.' },
  { topicId: 'body', text: 'I can hear with my ___.', answer: 'ears', options: ['ears', 'nose', 'hands'], hint: 'Nghe bằng tai.' },
  { topicId: 'body', text: 'Touch your ___. (cái mũi)', answer: 'nose', options: ['nose', 'hair', 'foot'], hint: 'nose = cái mũi.' },
  { topicId: 'clothes', text: 'These ___ my shoes.', answer: 'are', options: ['are', 'is', 'am'], hint: '“These” đi với “are”.' },
  { topicId: 'clothes', text: 'She ___ a pink dress.', answer: 'has', options: ['has', 'have', 'is'], hint: '“She” đi với “has”.' },
  { topicId: 'clothes', text: 'It is raining. Take your ___.', answer: 'umbrella', options: ['umbrella', 'ball', 'socks'], hint: 'Trời mưa mang ô.' },
  { topicId: 'home', text: 'The cat is ___ the box. (bên trong)', answer: 'in', options: ['in', 'on', 'at'], hint: 'in = bên trong.' },
  { topicId: 'home', text: 'The book is ___ the table. (bên trên)', answer: 'on', options: ['on', 'in', 'at'], hint: 'on = ở trên.' },
  { topicId: 'home', text: 'Mum is cooking in the ___.', answer: 'kitchen', options: ['kitchen', 'bedroom', 'garden'], hint: 'Nấu ăn trong bếp.' },
  { topicId: 'home', text: '___ is the dog? – It’s in the garden.', answer: 'Where', options: ['Where', 'What', 'Who'], hint: '“Where” hỏi ở đâu.' },
  { topicId: 'nature', text: 'It is ___. Let’s go to the beach.', answer: 'sunny', options: ['sunny', 'rainy', 'cold'], hint: 'Đi biển khi trời nắng.' },
  { topicId: 'nature', text: 'I can see the ___ at night.', answer: 'moon', options: ['moon', 'sun', 'rainbow'], hint: 'Ban đêm thấy mặt trăng.' },
  { topicId: 'actions', text: 'Can you swim? – Yes, I ___.', answer: 'can', options: ['can', 'do', 'am'], hint: 'Câu hỏi “Can you…?” trả lời “Yes, I can.”' },
  { topicId: 'actions', text: 'Stand ___, please.', answer: 'up', options: ['up', 'down', 'on'], hint: 'Stand up = đứng lên.' },
  { topicId: 'actions', text: 'Sit ___, please.', answer: 'down', options: ['down', 'up', 'in'], hint: 'Sit down = ngồi xuống.' },
  { topicId: 'actions', text: 'A bird can ___.', answer: 'fly', options: ['fly', 'swim', 'read'], hint: 'Chim biết bay.' },
  { topicId: 'feelings', text: 'How are you? – I’m ___, thank you.', answer: 'fine', options: ['fine', 'seven', 'Nam'], hint: 'Đáp lời hỏi thăm sức khỏe.' },
  { topicId: 'feelings', text: 'I’m ___. I want some bread.', answer: 'hungry', options: ['hungry', 'thirsty', 'happy'], hint: 'Đói thì muốn ăn.' },
  { topicId: 'feelings', text: 'I ___ happy.', answer: 'am', options: ['am', 'is', 'are'], hint: '“I” đi với “am”.' },
  // Level 2: harder grammar for the commune-level exam.
  ...([
    ['numbers', 'There ___ three books on the desk.', 'are', ['are', 'is', 'am'], 'Nhiều đồ vật dùng “There are”.'],
    ['animals', 'There ___ a cat under the table.', 'is', ['is', 'are', 'am'], 'Một con vật dùng “There is”.'],
    ['home', 'The ball is ___ the chair. (bên dưới)', 'under', ['under', 'on', 'in'], 'under = bên dưới.'],
    ['home', 'The dog is ___ the door. (phía sau)', 'behind', ['behind', 'under', 'on'], 'behind = phía sau.'],
    ['home', 'The lamp is ___ the bed. (bên cạnh)', 'next to', ['next to', 'in', 'under'], 'next to = bên cạnh.'],
    ['home', 'Where ___ my shoes? – They are under the bed.', 'are', ['are', 'is', 'am'], '“shoes” số nhiều nên dùng “are”.'],
    ['school', 'What are these? – They ___ rulers.', 'are', ['are', 'is', 'am'], '“They” đi với “are”.'],
    ['school', 'What’s this? – It’s ___ orange pencil.', 'an', ['an', 'a', 'two'], 'Trước “orange” (nguyên âm o) dùng “an”.'],
    ['clothes', 'What’s that? – It’s ___ umbrella.', 'an', ['an', 'a', 'the'], 'Trước “umbrella” (nguyên âm u) dùng “an”.'],
    ['family', 'This is my sister. ___ name is Lan.', 'Her', ['Her', 'His', 'My'], 'Tên của bạn nữ: “Her name”.'],
    ['family', 'This is my brother. ___ name is Minh.', 'His', ['His', 'Her', 'Your'], 'Tên của bạn nam: “His name”.'],
    ['family', 'He ___ a big dog.', 'has', ['has', 'have', 'is'], '“He/She” đi với “has”.'],
    ['body', 'My sister ___ long hair.', 'has', ['has', 'have', 'are'], '“My sister” = she, dùng “has”.'],
    ['body', 'I brush my ___ every morning.', 'teeth', ['teeth', 'hair', 'ears'], 'Đánh răng: brush my teeth.'],
    ['body', 'Wash your ___ before you eat.', 'hands', ['hands', 'legs', 'eyes'], 'Rửa tay trước khi ăn.'],
    ['actions', 'Can he swim? – No, he ___.', 'can’t', ['can’t', 'can', 'isn’t'], 'Trả lời “Không” với “Can” dùng can’t.'],
    ['actions', 'I can run, but I ___ swim.', 'can’t', ['can’t', 'can', 'don’t'], '“but” (nhưng) báo ý ngược lại.'],
    ['actions', '___ you dance? – Yes, I can.', 'Can', ['Can', 'Do', 'Are'], 'Câu trả lời “I can” nên hỏi bằng “Can”.'],
    ['actions', 'Let’s ___ a picture.', 'draw', ['draw', 'drink', 'sleep'], 'Vẽ tranh: draw a picture.'],
    ['toys', 'I can ___ a kite.', 'fly', ['fly', 'read', 'eat'], 'Thả diều: fly a kite.'],
    ['food', 'Do you like milk? – No, I ___.', 'don’t', ['don’t', 'can’t', 'isn’t'], 'Trả lời “Không” với “Do you” dùng don’t.'],
    ['food', '___ you like bananas? – Yes, I do.', 'Do', ['Do', 'Can', 'Are'], 'Câu trả lời “I do” nên hỏi bằng “Do”.'],
    ['food', 'I have two ___.', 'boxes', ['boxes', 'boxs', 'box'], '“box” thêm “es” thành boxes.'],
    ['numbers', 'How many ___ are there? – There are two.', 'pens', ['pens', 'pen', 'a pen'], 'Sau “How many” dùng danh từ số nhiều.'],
    ['numbers', 'Ten minus four is ___.', 'six', ['six', 'five', 'seven'], '10 − 4 = 6.'],
    ['numbers', 'Seven and eight is ___.', 'fifteen', ['fifteen', 'fourteen', 'fifty'], '7 + 8 = 15.'],
    ['greetings', 'Is this your bag? – Yes, ___ is.', 'it', ['it', 'he', 'she'], 'Đồ vật dùng “it”.'],
    ['greetings', 'Are they your friends? – Yes, they ___.', 'are', ['are', 'is', 'do'], '“they” đi với “are”.'],
    ['greetings', '___ are you? – I’m fine, thanks.', 'How', ['How', 'What', 'Who'], 'Hỏi thăm sức khỏe: How are you?'],
    ['greetings', 'Good ___! – It’s seven o’clock in the morning.', 'morning', ['morning', 'night', 'evening'], 'Buổi sáng: Good morning.'],
    ['nature', 'It’s ___ today. Take your umbrella.', 'rainy', ['rainy', 'sunny', 'hot'], 'Mang ô vì trời mưa.'],
    ['nature', 'Fish live in the ___.', 'water', ['water', 'tree', 'sky'], 'Cá sống dưới nước.'],
    ['animals', 'A cow lives on a ___.', 'farm', ['farm', 'zoo', 'shop'], 'Bò sống ở nông trại.'],
    ['animals', 'A monkey can ___ trees.', 'climb', ['climb', 'swim', 'read'], 'Khỉ trèo cây: climb.'],
    ['places', 'We can see lions at the ___.', 'zoo', ['zoo', 'farm', 'school'], 'Xem sư tử ở sở thú.'],
    ['places', 'I buy food at the ___.', 'supermarket', ['supermarket', 'hospital', 'library'], 'Mua đồ ăn ở siêu thị.'],
    ['places', 'I read books in the ___.', 'library', ['library', 'kitchen', 'pool'], 'Đọc sách ở thư viện.'],
    ['jobs', 'My father works in a hospital. He is a ___.', 'doctor', ['doctor', 'farmer', 'pilot'], 'Làm ở bệnh viện: bác sĩ.'],
    ['jobs', 'A ___ flies a plane.', 'pilot', ['pilot', 'driver', 'chef'], 'Phi công lái máy bay.'],
    ['jobs', 'A ___ cooks food in a restaurant.', 'chef', ['chef', 'nurse', 'singer'], 'Đầu bếp nấu ăn.'],
    ['time', 'What ___ is it today? – It’s Monday.', 'day', ['day', 'time', 'colour'], 'Hỏi thứ: What day…?'],
    ['time', 'What ___ is it? – It’s nine o’clock.', 'time', ['time', 'day', 'old'], 'Hỏi giờ: What time…?'],
    ['time', 'I go to school ___ Monday.', 'on', ['on', 'in', 'at'], 'Trước thứ trong tuần dùng “on”.'],
    ['time', 'I get up ___ six o’clock.', 'at', ['at', 'on', 'in'], 'Trước giờ dùng “at”.'],
    ['time', 'The day after Friday is ___.', 'Saturday', ['Saturday', 'Thursday', 'Sunday'], 'Sau thứ Sáu là thứ Bảy.'],
    ['time', 'Sunday, Monday, ___, Wednesday.', 'Tuesday', ['Tuesday', 'Thursday', 'Friday'], 'Thứ tự: Chủ nhật, thứ Hai, thứ Ba.'],
    ['feelings', 'She is crying. She is ___.', 'sad', ['sad', 'happy', 'hungry'], 'Khóc vì buồn.'],
    ['feelings', 'I want to sleep. I’m ___.', 'sleepy', ['sleepy', 'thirsty', 'angry'], 'Muốn ngủ: buồn ngủ.'],
  ] as const).map(([topicId, text, answer, options, hint]) => ({ topicId, text, answer, options: [...options], hint, level: 2 as const })),
]

export const IOE_REORDERS: IoeReorder[] = [
  { topicId: 'greetings', sentence: 'What is your name?' },
  { topicId: 'greetings', sentence: 'How old are you?' },
  { topicId: 'greetings', sentence: 'Nice to meet you.' },
  { topicId: 'colors', sentence: 'My bag is blue.' },
  { topicId: 'colors', sentence: 'What colour is it?' },
  { topicId: 'numbers', sentence: 'I have two pens.' },
  { topicId: 'numbers', sentence: 'How many birds are there?' },
  { topicId: 'family', sentence: 'She is my sister.' },
  { topicId: 'family', sentence: 'This is my grandpa.' },
  { topicId: 'school', sentence: 'This is my pencil.' },
  { topicId: 'school', sentence: 'Open your book, please.' },
  { topicId: 'toys', sentence: 'I can ride a bike.' },
  { topicId: 'toys', sentence: 'Let’s play with the ball.' },
  { topicId: 'animals', sentence: 'Look at the zebra.' },
  { topicId: 'animals', sentence: 'It is a big elephant.' },
  { topicId: 'food', sentence: 'I like apples.' },
  { topicId: 'food', sentence: 'I want some milk.' },
  { topicId: 'body', sentence: 'I have two hands.' },
  { topicId: 'body', sentence: 'Touch your nose.' },
  { topicId: 'clothes', sentence: 'These are my shoes.' },
  { topicId: 'clothes', sentence: 'I like my red hat.' },
  { topicId: 'home', sentence: 'The cat is on the bed.' },
  { topicId: 'home', sentence: 'Mum is in the kitchen.' },
  { topicId: 'nature', sentence: 'I can see a rainbow.' },
  { topicId: 'nature', sentence: 'It is sunny today.' },
  { topicId: 'actions', sentence: 'Can you swim?' },
  { topicId: 'actions', sentence: 'I can sing a song.' },
  { topicId: 'feelings', sentence: 'I am happy.' },
  { topicId: 'feelings', sentence: 'Are you hungry?' },
  { topicId: 'places', sentence: 'Let’s go to the zoo.' },
  { topicId: 'jobs', sentence: 'My mother is a nurse.' },
  { topicId: 'time', sentence: 'What day is it today?' },
  ...([
    ['numbers', 'There are two cats on the bed.'],
    ['home', 'The ball is under the chair.'],
    ['home', 'Where are my shoes?'],
    ['time', 'What time is it?'],
    ['time', 'I go to school on Monday.'],
    ['body', 'She has long black hair.'],
    ['food', 'Do you like ice cream?'],
    ['family', 'This is her new doll.'],
    ['numbers', 'How many pens do you have?'],
    ['jobs', 'My father is a doctor.'],
    ['actions', 'I can’t ride a bike.'],
    ['greetings', 'They are my friends.'],
    ['places', 'We buy food at the supermarket.'],
    ['animals', 'A monkey can climb trees.'],
    ['actions', 'Can you fly a kite?'],
    ['time', 'Happy birthday to you!'],
  ] as const).map(([topicId, sentence]) => ({ topicId, sentence, level: 2 as const })),
]

export const IOE_FORMATS = [
  { kind: 'picture', title: 'Nhìn tranh chọn từ', text: 'Quan sát hình và chọn từ tiếng Anh đúng.', icon: Eye },
  { kind: 'listen', title: 'Nghe và chọn', text: 'Nghe từ và chọn đáp án đúng.', icon: Ear },
  { kind: 'missing-letter', title: 'Điền chữ cái còn thiếu', text: 'Tìm chữ cái bị mất, ví dụ c _ t → a.', icon: Pencil },
  { kind: 'unscramble', title: 'Sắp xếp chữ cái', text: 'Sắp xếp chữ cái lộn xộn thành từ đúng.', icon: Shapes },
  { kind: 'odd-one-out', title: 'Chọn từ khác loại', text: 'Tìm từ không cùng nhóm với các từ còn lại.', icon: Puzzle },
  { kind: 'fill-blank', title: 'Hoàn thành câu', text: 'Chọn từ phù hợp điền vào chỗ trống.', icon: NotebookPen },
  { kind: 'reorder', title: 'Sắp xếp từ thành câu', text: 'Bấm các từ theo đúng thứ tự để tạo câu.', icon: BookOpen },
] as const

export type IoeQuestionKind = (typeof IOE_FORMATS)[number]['kind']

interface QuestionBase {
  id: string
  topicId: string
}

export type IoeQuestion =
  | (QuestionBase & { kind: 'picture' | 'listen'; word: IoeWord; options: string[]; answer: string })
  | (QuestionBase & { kind: 'missing-letter'; word: IoeWord; masked: string; options: string[]; answer: string })
  | (QuestionBase & { kind: 'unscramble'; word: IoeWord; letters: string[]; answer: string })
  | (QuestionBase & { kind: 'odd-one-out'; options: string[]; answer: string; reason: string })
  | (QuestionBase & { kind: 'fill-blank'; sentence: IoeSentence; options: string[]; answer: string })
  | (QuestionBase & { kind: 'reorder'; tokens: string[]; answer: string; ending: string })

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'
const VOWELS = 'aeiou'
const ODD_TOPICS = ['colors', 'numbers', 'family', 'school', 'toys', 'animals', 'food', 'body', 'clothes', 'home', 'nature', 'actions', 'feelings', 'places', 'jobs', 'time']
/** Topic pairs that look closer together, used for harder odd-one-out questions. */
const RELATED_TOPICS: [string, string][] = [
  ['animals', 'food'], ['clothes', 'body'], ['home', 'places'], ['jobs', 'family'], ['actions', 'feelings'],
  ['colors', 'numbers'], ['school', 'toys'], ['nature', 'places'], ['time', 'numbers'], ['food', 'home'],
]
/** Words that belong to two groups (fish = animal/food, orange = colour/fruit…), never used in odd-one-out. */
const ODD_EXCLUDE = new Set(['fish', 'orange', 'water', 'star', 'chef', 'kitchen'])
/** Letters children often confuse; used as distractors in harder missing-letter questions. */
const LOOKALIKE_LETTERS: Record<string, string> = {
  b: 'dpq', d: 'bpq', p: 'bdq', q: 'bdp', m: 'nwu', n: 'mhu', u: 'nvo', v: 'wyu', w: 'vmu',
  a: 'eou', e: 'aio', i: 'eyl', o: 'aeu', c: 'kes', k: 'cgh', s: 'czx', g: 'jqy', j: 'gyi',
  l: 'iet', t: 'fld', f: 'tvh', h: 'nkb', r: 'ln', y: 'ijv', x: 'zks', z: 'sx',
}

export type IoeDifficulty = 1 | 2

export interface IoeExamPreset {
  id: 'quick' | 'school' | 'commune'
  /** Value stored in IoeAttempt.topicId; quick keeps null for compatibility with earlier results. */
  attemptId: string | null
  title: string
  subtitle: string
  description: string
  questions: number
  seconds: number
  difficulty: IoeDifficulty
  /** Exam mode: no feedback between questions, answers auto-advance, review at the end. */
  exam: boolean
  plan: Partial<Record<IoeQuestionKind, number>>
}

export const IOE_EXAMS: IoeExamPreset[] = [
  {
    id: 'quick', attemptId: null, title: 'Khởi động', subtitle: '20 câu · 5 phút',
    description: 'Có báo đúng/sai và giải thích sau từng câu. Hợp để làm quen dạng bài.',
    questions: 20, seconds: 5 * 60, difficulty: 1, exam: false,
    plan: { picture: 4, listen: 3, 'missing-letter': 3, unscramble: 2, 'odd-one-out': 2, 'fill-blank': 4, reorder: 2 },
  },
  {
    id: 'school', attemptId: 'exam:school', title: 'Đề cấp trường', subtitle: '100 câu · 15 phút',
    description: 'Giống áp lực thi thật: khoảng 9 giây mỗi câu, chọn xong tự sang câu mới, xem đáp án ở cuối bài.',
    questions: 100, seconds: 15 * 60, difficulty: 1, exam: true,
    plan: { picture: 20, listen: 16, 'missing-letter': 16, unscramble: 8, 'odd-one-out': 10, 'fill-blank': 22, reorder: 8 },
  },
  {
    id: 'commune', attemptId: 'exam:commune', title: 'Đề cấp xã', subtitle: '100 câu · 15 phút · khó hơn',
    description: 'Nhiều câu ngữ pháp hơn (there is/are, his/her, can’t, on/at, giới từ), đáp án nhiễu gần giống nhau, từ dài hơn.',
    questions: 100, seconds: 15 * 60, difficulty: 2, exam: true,
    plan: { picture: 14, listen: 14, 'missing-letter': 16, unscramble: 10, 'odd-one-out': 12, 'fill-blank': 26, reorder: 8 },
  },
]

export function examById(id: IoeExamPreset['id']): IoeExamPreset {
  return IOE_EXAMS.find((exam) => exam.id === id) ?? IOE_EXAMS[0]
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
  }
  return copy
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export function topicById(id: string): IoeTopic {
  return IOE_TOPICS.find((topic) => topic.id === id) ?? IOE_TOPICS[0]
}

const allWords = IOE_TOPICS.flatMap((topic) => topic.words)
const isSimpleWord = (value: string) => /^[A-Za-z]+$/.test(value)

/** Higher score = looks/sounds more like the answer (same start, similar length, shared letters). */
function similarity(a: string, b: string): number {
  const x = a.toLowerCase()
  const y = b.toLowerCase()
  let score = 0
  if (x[0] === y[0]) score += 3
  if (x.slice(-2) === y.slice(-2)) score += 2
  score += Math.max(0, 2 - Math.abs(x.length - y.length))
  const letters = new Set(x)
  score += [...new Set(y)].filter((letter) => letters.has(letter)).length * 0.5
  return score
}

const sameVisual = (a: IoeWord, b: IoeWord) => Boolean(a.visual && b.visual && (
  (a.visual.icon && a.visual.icon === b.visual.icon) || (a.visual.swatch && a.visual.swatch === b.visual.swatch) || (a.visual.glyph && a.visual.glyph === b.visual.glyph)
))

function wordOptions(answer: IoeWord, topic: IoeTopic, difficulty: IoeDifficulty): string[] {
  // Never offer a distractor drawn with the same picture (sun/morning, bed/sleep…).
  const allowed = (item: IoeWord) => item.english !== answer.english && !sameVisual(item, answer)
  const pool = topic.words.length >= 4 ? topic.words : allWords
  const sameTopic = shuffle(pool.filter(allowed))
  if (difficulty === 1) return shuffle([answer.english, ...sameTopic.slice(0, 3).map((item) => item.english)])

  const lookalikes = allWords
    .filter((item) => allowed(item) && !item.english.includes(' '))
    .map((item) => ({ item, score: similarity(answer.english, item.english) + Math.random() }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ item }) => item)
  const chosen: string[] = []
  for (const item of [...shuffle(lookalikes).slice(0, 2), ...sameTopic]) {
    if (chosen.length >= 3) break
    if (!chosen.includes(item.english)) chosen.push(item.english)
  }
  return shuffle([answer.english, ...chosen])
}

let questionCounter = 0
const nextId = () => `ioe-${Date.now()}-${(questionCounter += 1)}`

interface BuildContext {
  used: Set<string>
  difficulty: IoeDifficulty
  /** Topic drills use every level of their own topic; mixed exams pick by difficulty. */
  scoped: boolean
}

type WordKind = 'picture' | 'listen' | 'missing-letter' | 'unscramble'

function wordFits(kind: WordKind, value: string, difficulty: IoeDifficulty): boolean {
  if (kind === 'missing-letter') return isSimpleWord(value) && value.length >= (difficulty === 2 ? 4 : 3)
  if (kind === 'unscramble') return isSimpleWord(value) && value.length >= (difficulty === 2 ? 5 : 3) && value.length <= (difficulty === 2 ? 9 : 7)
  return true
}

function makeWordQuestion(kind: WordKind, topic: IoeTopic, context: BuildContext): IoeQuestion | null {
  const { used, difficulty } = context
  const eligible = topic.words.filter((item) => (kind !== 'picture' || Boolean(item.visual)) && wordFits(kind, item.english, difficulty))
  const fresh = eligible.filter((item) => !used.has(`word:${item.english}`))
  const candidates = fresh.length ? fresh : eligible.filter((item) => !used.has(`${kind}:${item.english}`))
  if (!candidates.length) return null
  const target = pick(candidates)
  used.add(`word:${target.english}`)
  used.add(`${kind}:${target.english}`)

  if (kind === 'picture' || kind === 'listen') {
    return { id: nextId(), topicId: topic.id, kind, word: target, options: wordOptions(target, topic, difficulty), answer: target.english }
  }

  if (kind === 'missing-letter') {
    const letters = [...target.english]
    const allowed = letters.flatMap((letter, index) => (index === 0 && letter !== letter.toLowerCase()) ? [] : [index])
    const vowelPositions = allowed.filter((index) => VOWELS.includes(letters[index]))
    const vowelChance = difficulty === 2 ? 0.4 : 0.65
    const position = vowelPositions.length && Math.random() < vowelChance ? pick(vowelPositions) : pick(allowed)
    const answer = letters[position].toLowerCase()
    const masked = letters.map((letter, index) => index === position ? '_' : letter).join(' ')
    const near = difficulty === 2 ? [...(LOOKALIKE_LETTERS[answer] ?? '')] : []
    const sourcePool = VOWELS.includes(answer) ? VOWELS : ALPHABET
    const distractors: string[] = []
    for (const letter of [...shuffle(near), ...shuffle([...sourcePool])]) {
      if (distractors.length >= 3) break
      if (letter !== answer && !distractors.includes(letter)) distractors.push(letter)
    }
    return { id: nextId(), topicId: topic.id, kind, word: target, masked, options: shuffle([answer, ...distractors]), answer }
  }

  let letters = shuffle([...target.english])
  for (let attempt = 0; attempt < 8 && letters.join('') === target.english; attempt += 1) letters = shuffle(letters)
  return { id: nextId(), topicId: topic.id, kind, word: target, letters, answer: target.english }
}

function makeOddQuestion(topic: IoeTopic, context: BuildContext): IoeQuestion | null {
  let baseTopic = ODD_TOPICS.includes(topic.id) ? topic : topicById(pick(ODD_TOPICS))
  let otherTopic: IoeTopic
  const related = RELATED_TOPICS.filter((pair) => pair.includes(baseTopic.id))
  if (context.difficulty === 2 && !context.scoped && Math.random() < 0.7) {
    const pair = related.length ? pick(related) : pick(RELATED_TOPICS)
    if (!pair.includes(baseTopic.id)) baseTopic = topicById(pair[0])
    otherTopic = topicById(pair[0] === baseTopic.id ? pair[1] : pair[0])
  } else {
    otherTopic = topicById(pick(ODD_TOPICS.filter((id) => id !== baseTopic.id)))
  }
  const group = shuffle(baseTopic.words.filter((item) => !ODD_EXCLUDE.has(item.english))).slice(0, 3)
  const odd = pick(otherTopic.words.filter((item) => !ODD_EXCLUDE.has(item.english)))
  if (group.length < 3) return null
  const key = `odd:${[...group.map((item) => item.english), odd.english].sort().join('|')}`
  if (context.used.has(key)) return null
  context.used.add(key)
  return {
    id: nextId(),
    topicId: topic.id,
    kind: 'odd-one-out',
    options: shuffle([...group.map((item) => item.english), odd.english]),
    answer: odd.english,
    reason: `“${odd.english}” (${odd.vietnamese}) thuộc nhóm ${otherTopic.title.toLowerCase()}, ba từ còn lại thuộc nhóm ${baseTopic.title.toLowerCase()}.`,
  }
}

/** Picks an unused item; exams prefer the level that matches the difficulty and fall back to the other. */
function pickLeveled<T extends { topicId: string; level?: 1 | 2 }>(items: T[], topic: IoeTopic | null, context: BuildContext, keyOf: (item: T) => string): T | null {
  const unused = items.filter((item) => (!topic || item.topicId === topic.id) && !context.used.has(keyOf(item)))
  if (!unused.length) return null
  if (context.scoped) return pick(unused)
  const hard = unused.filter((item) => item.level === 2)
  const easy = unused.filter((item) => item.level !== 2)
  const preferHard = context.difficulty === 2 ? Math.random() < 0.65 : Math.random() < 0.1
  const preferred = preferHard ? hard : easy
  return pick(preferred.length ? preferred : unused)
}

function makeSentenceQuestion(topic: IoeTopic | null, context: BuildContext): IoeQuestion | null {
  const sentence = pickLeveled(IOE_SENTENCES, topic, context, (item) => `fill:${item.text}`)
  if (!sentence) return null
  context.used.add(`fill:${sentence.text}`)
  return { id: nextId(), topicId: sentence.topicId, kind: 'fill-blank', sentence, options: shuffle(sentence.options), answer: sentence.answer }
}

function makeReorderQuestion(topic: IoeTopic | null, context: BuildContext): IoeQuestion | null {
  const item = pickLeveled(IOE_REORDERS, topic, context, (entry) => `reorder:${entry.sentence}`)
  if (!item) return null
  context.used.add(`reorder:${item.sentence}`)
  const ending = /[.?!]$/.test(item.sentence) ? item.sentence.slice(-1) : ''
  const body = ending ? item.sentence.slice(0, -1) : item.sentence
  const words = body.split(' ')
  let tokens = shuffle(words)
  for (let attempt = 0; attempt < 8 && tokens.join(' ') === body; attempt += 1) tokens = shuffle(words)
  return { id: nextId(), topicId: item.topicId, kind: 'reorder', tokens, answer: body, ending }
}

function makeQuestion(kind: IoeQuestionKind, topic: IoeTopic, context: BuildContext): IoeQuestion | null {
  switch (kind) {
    case 'picture':
    case 'listen':
    case 'missing-letter':
    case 'unscramble':
      return makeWordQuestion(kind, topic, context)
    case 'odd-one-out':
      return makeOddQuestion(topic, context)
    case 'fill-blank':
      return makeSentenceQuestion(context.scoped ? topic : null, context)
    case 'reorder':
      return makeReorderQuestion(context.scoped ? topic : null, context)
  }
}

const TOPIC_PLAN: IoeQuestionKind[] = ['picture', 'listen', 'missing-letter', 'fill-blank', 'picture', 'unscramble', 'listen', 'odd-one-out', 'missing-letter', 'reorder']
const FALLBACK_ORDER: IoeQuestionKind[] = ['listen', 'missing-letter', 'fill-blank', 'picture', 'odd-one-out', 'unscramble', 'reorder']
const KIND_ORDER: IoeQuestionKind[] = ['picture', 'listen', 'missing-letter', 'unscramble', 'odd-one-out', 'fill-blank', 'reorder']

/** 10-question drill for one topic (all levels of that topic, with feedback). */
export function buildTopicQuestions(topicId: string): IoeQuestion[] {
  const topic = topicById(topicId)
  const context: BuildContext = { used: new Set(), difficulty: 1, scoped: true }
  return TOPIC_PLAN.flatMap((kind) => {
    const question = makeQuestion(kind, topic, context)
      ?? FALLBACK_ORDER.map((fallback) => makeQuestion(fallback, topic, context)).find(Boolean)
    return question ? [question] : []
  })
}

/**
 * Mixed exam across all topics. Questions are grouped by format like exam sections
 * (shuffled inside each section) and topics rotate so every topic appears.
 */
export function buildExamQuestions(examId: IoeExamPreset['id']): IoeQuestion[] {
  const exam = examById(examId)
  const context: BuildContext = { used: new Set(), difficulty: exam.difficulty, scoped: false }
  const pictureTopics = IOE_TOPICS.filter((topic) => topic.words.some((entry) => entry.visual))
  const sections: IoeQuestion[][] = []
  let rotation = shuffle(IOE_TOPICS)
  let cursor = 0
  const nextTopic = (kind: IoeQuestionKind) => {
    if (kind === 'picture') return pick(pictureTopics)
    if (cursor >= rotation.length) { rotation = shuffle(IOE_TOPICS); cursor = 0 }
    return rotation[(cursor += 1) - 1]
  }

  for (const kind of KIND_ORDER) {
    const section: IoeQuestion[] = []
    const target = exam.plan[kind] ?? 0
    for (let attempt = 0; section.length < target && attempt < target * 6; attempt += 1) {
      const question = makeQuestion(kind, nextTopic(kind), context)
      if (question) section.push(question)
    }
    sections.push(section)
  }

  const questions = sections.flatMap((section) => shuffle(section))
  for (let attempt = 0; questions.length < exam.questions && attempt < exam.questions * 6; attempt += 1) {
    const kind = FALLBACK_ORDER[attempt % FALLBACK_ORDER.length]
    const question = makeQuestion(kind, nextTopic(kind), context)
    if (question) questions.push(question)
  }
  return questions.slice(0, exam.questions)
}

/** Text as it should be read aloud: no Vietnamese hints, curly quotes and dialogue dashes normalized. */
export function ioeSpeechForm(text: string): string {
  return text
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/\s*–\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Stable mp3 key for a spoken IOE text, shared by the app and scripts/generate-ioe-audio.mjs. */
export function ioeAudioKey(text: string): string {
  const slug = ioeSpeechForm(text).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72)
  return `ioe-${slug}`
}

export function fillBlankSpeech(sentence: IoeSentence): string {
  return sentence.text.replace('___', sentence.answer)
}

export function questionSpeechText(question: IoeQuestion): string {
  switch (question.kind) {
    case 'picture':
    case 'listen':
    case 'missing-letter':
    case 'unscramble':
      return question.word.english
    case 'odd-one-out':
      return question.answer
    case 'fill-blank':
      return fillBlankSpeech(question.sentence)
    case 'reorder':
      return `${question.answer}${question.ending}`
  }
}

/** Every text the IOE tab can read aloud; used to pre-generate audio files. */
export function ioeAudioTexts(): { key: string; text: string; kind: 'word' | 'sentence' }[] {
  const entries = new Map<string, { key: string; text: string; kind: 'word' | 'sentence' }>()
  const add = (raw: string, kind: 'word' | 'sentence') => {
    const key = ioeAudioKey(raw)
    if (!entries.has(key)) entries.set(key, { key, text: ioeSpeechForm(raw), kind })
  }
  allWords.forEach((item) => add(item.english, 'word'))
  IOE_TOPICS.forEach((topic) => topic.patterns.forEach((pattern) => add(pattern, 'sentence')))
  IOE_SENTENCES.forEach((sentence) => add(fillBlankSpeech(sentence), 'sentence'))
  IOE_REORDERS.forEach((item) => add(item.sentence, 'sentence'))
  return [...entries.values()]
}

export const IOE_TOTAL_WORDS = allWords.length
