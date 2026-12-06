export type SubjectId = 'english' | 'math' | 'science' | 'grammar'
export type Skill = 'Nghe' | 'Nói' | 'Đọc' | 'Viết'

export interface Term {
  id: string
  en: string
  vi: string
  chunk?: string
}

export interface Pattern {
  id: string
  question: string
  answer: string
  note?: string
}

export interface Topic {
  id: string
  subject: SubjectId
  unit: string
  title: string
  description: string
  terms: Term[]
  patterns: Pattern[]
}

export interface QuizQuestion {
  id: string
  subject: SubjectId
  skill: Skill
  prompt: string
  options: string[]
  answer: string
  explanation: string
  audio?: string
}

export interface StudyDay {
  date: string
  shortDate: string
  title: string
  focus: string
  topicIds: string[]
  minutes: number
}

export interface ExamInfo {
  subject: SubjectId
  date: string
  weekday: string
  shortDate: string
  skills: string
}

const term = (topic: string, en: string, vi: string, chunk?: string): Term => ({
  id: `${topic}-${en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  en,
  vi,
  chunk,
})

const pattern = (topic: string, index: number, question: string, answer: string, note?: string): Pattern => ({
  id: `${topic}-pattern-${index}`,
  question,
  answer,
  note,
})

export const SUBJECTS: Record<SubjectId, { label: string; shortLabel: string; examDate: string; color: string }> = {
  english: { label: 'Tiếng Anh ngôn ngữ', shortLabel: 'English', examDate: '16/12/2026', color: '#2563EB' },
  math: { label: 'Toán tiếng Anh', shortLabel: 'Math', examDate: '17/12/2026', color: '#D97706' },
  science: { label: 'Khoa học tiếng Anh', shortLabel: 'Science', examDate: '17/12/2026', color: '#15803D' },
  grammar: { label: 'Bổ trợ ngữ pháp', shortLabel: 'Grammar', examDate: '18/12/2026', color: '#7C3AED' },
}

export const EXAMS: ExamInfo[] = [
  { subject: 'english', date: '2026-12-16', weekday: 'Thứ Tư', shortDate: '16/12', skills: 'Nghe · Nói · Đọc · Viết' },
  { subject: 'math', date: '2026-12-17', weekday: 'Thứ Năm', shortDate: '17/12', skills: 'Toán – Khoa học · Nghe · Đọc · Viết' },
  { subject: 'grammar', date: '2026-12-18', weekday: 'Thứ Sáu', shortDate: '18/12', skills: 'Đọc · Viết' },
]

export const FIRST_EXAM_DATE = '2026-12-16'
export const SYLLABUS_DATE = '04/12/2026'

// ---------- I. ENGLISH LANGUAGE ----------

const animalTerms = [
  term('animals', 'a turtle', 'một con rùa', 'turtles crawling on the rock'),
  term('animals', 'a dog', 'một con chó', 'dogs – puppies'),
  term('animals', 'a cat', 'một con mèo', 'cats – kittens'),
  term('animals', 'a horse', 'một con ngựa', 'ride a horse'),
  term('animals', 'a sheep', 'một con cừu', 'sheep – lambs'),
  term('animals', 'a duck', 'một con vịt', 'see the ducks'),
  term('animals', 'a cow', 'một con bò', 'a brown cow'),
  term('animals', 'a goat', 'một con dê', 'a little goat'),
  term('animals', 'a chicken', 'một con gà', 'chickens – chicks'),
  term('animals', 'an elephant', 'một con voi', 'elephants – calves'),
  term('animals', 'kittens', 'mèo con', 'cats – kittens'),
  term('animals', 'puppies', 'chó con', 'dogs – puppies'),
  term('animals', 'calves', 'voi con', 'Baby elephants are called calves.'),
  term('animals', 'lambs', 'cừu con', 'sheep – lambs'),
  term('animals', 'chicks', 'gà con', 'chickens – chicks'),
  term('animals', 'swim in the river', 'bơi ở sông', 'Do you want to swim in a river?'),
  term('animals', 'ride a horse', 'cưỡi ngựa', 'I want to ride a horse.'),
  term('animals', 'see the ducks', 'ngắm những con vịt', 'She wants to see the ducks.'),
  term('animals', 'climb a tree', 'trèo cây', 'I want to climb a tree.'),
  term('animals', 'fly', 'bay', 'The birds are flying.'),
  term('animals', 'swim', 'bơi', 'The ducks are swimming.'),
  term('animals', 'run', 'chạy', 'The horses are running.'),
  term('animals', 'sleep', 'ngủ', 'The cat is sleeping.'),
  term('animals', 'crawl', 'bò, trườn', 'The turtles are crawling.'),
  term('animals', 'see', 'nhìn thấy', 'I can see a dog.'),
  term('animals', 'eat', 'ăn', 'The cat is eating fish.'),
  term('animals', 'jump', 'nhảy', 'The goats are jumping.'),
  term('animals', 'sing', 'hát', 'The bird is singing.'),
  term('animals', 'dog', 'con chó', 'D/d – dog'),
  term('animals', 'desk', 'bàn học', 'D/d – desk'),
  term('animals', 'bedroom', 'phòng ngủ', 'D/d – bedroom'),
  term('animals', 'duck', 'con vịt', 'D/d – duck'),
  term('animals', 'doll', 'búp bê', 'D/d – doll'),
  term('animals', 'bird', 'con chim', 'D/d – bird'),
  term('animals', 'Monday', 'thứ Hai', 'D/d – Monday'),
]

const classTerms = [
  term('class', 'glue', 'keo dán', 'gluing paper animals'),
  term('class', 'scissors', 'cái kéo', 'Are there any scissors on the desk?'),
  term('class', 'a marker', 'bút dạ', 'Is there a marker in the bag?'),
  term('class', 'a notebook', 'quyển vở', 'a blue notebook'),
  term('class', 'a paintbrush', 'cọ vẽ', 'I’m using a paintbrush.'),
  term('class', 'a pen', 'bút mực', 'writing with a pen'),
  term('class', 'a pencil', 'bút chì', 'drawing with a pencil'),
  term('class', 'crayons', 'bút sáp màu', 'We are counting crayons.'),
  term('class', 'count – counting', 'đếm – đang đếm', 'We are counting crayons.'),
  term('class', 'color – coloring', 'tô màu – đang tô màu', 'They are coloring the pictures.'),
  term('class', 'talk – talking', 'nói chuyện – đang nói chuyện', 'They are talking.'),
  term('class', 'draw – drawing', 'vẽ – đang vẽ', 'I am drawing.'),
  term('class', 'glue – gluing', 'dán – đang dán', 'glue bỏ e rồi thêm -ing'),
  term('class', 'erase – erasing', 'tẩy – đang tẩy', 'erase bỏ e rồi thêm -ing'),
  term('class', 'cut – cutting', 'cắt – đang cắt', 'cut gấp đôi t rồi thêm -ing'),
  term('class', 'paint – painting', 'vẽ màu – đang vẽ màu', 'I’m painting.'),
  term('class', 'paper animals', 'con vật bằng giấy'),
  term('class', 'paper flowers', 'hoa bằng giấy'),
  term('class', 'paper people', 'người bằng giấy'),
  term('class', 'counting', 'đang đếm', 'C/c – counting'),
  term('class', 'coloring', 'đang tô màu', 'C/c – coloring'),
  term('class', 'computer', 'máy tính', 'C/c – computer'),
  term('class', 'cutting', 'đang cắt', 'C/c – cutting'),
  term('class', 'cooking', 'đang nấu ăn', 'C/c – cooking'),
  term('class', 'sock', 'chiếc tất', 'C/c – sock'),
]

const bootsTerms = [
  term('boots', 'Monday', 'thứ Hai'),
  term('boots', 'Tuesday', 'thứ Ba', 'It’s Tuesday today.'),
  term('boots', 'Wednesday', 'thứ Tư'),
  term('boots', 'Thursday', 'thứ Năm'),
  term('boots', 'Friday', 'thứ Sáu'),
  term('boots', 'Saturday', 'thứ Bảy'),
  term('boots', 'Sunday', 'Chủ nhật'),
  term('boots', 'sunny', 'nắng'),
  term('boots', 'cloudy', 'nhiều mây', 'It’s cloudy and rainy.'),
  term('boots', 'windy', 'có gió'),
  term('boots', 'hot', 'nóng', 'It’s hot. Take off your black coat.'),
  term('boots', 'cold', 'lạnh', 'It’s cold. Put on your purple jacket.'),
  term('boots', 'rainy', 'có mưa'),
  term('boots', 'snowy', 'có tuyết'),
  term('boots', 'stormy', 'có bão'),
  term('boots', 'a coat', 'áo khoác dày', 'She is wearing a coat and gloves.'),
  term('boots', 'a raincoat', 'áo mưa', 'Don’t forget your raincoat.'),
  term('boots', 'boots', 'đôi ủng'),
  term('boots', 'an umbrella', 'cái ô'),
  term('boots', 'jeans', 'quần bò', 'a T-shirt and jeans'),
  term('boots', 'gloves', 'đôi găng tay'),
  term('boots', 'a hat', 'cái mũ'),
  term('boots', 'sneakers', 'giày thể thao'),
  term('boots', 'shoes', 'đôi giày'),
  term('boots', 'a dress', 'váy liền'),
  term('boots', 'a T-shirt', 'áo phông'),
  term('boots', 'shorts', 'quần đùi'),
  term('boots', 'a bathing suit', 'đồ bơi', 'They are wearing bathing suits.'),
  term('boots', 'a jacket', 'áo khoác', 'Put on your purple jacket.'),
  term('boots', 'arctic hare', 'thỏ Bắc Cực'),
  term('boots', 'polar bear', 'gấu Bắc Cực'),
  term('boots', 'snow', 'tuyết'),
  term('boots', 'fur', 'bộ lông thú'),
  term('boots', 'Arctic fox', 'cáo Bắc Cực'),
  term('boots', 'rainy', 'có mưa', 'Phonics /r/ – rainy'),
  term('boots', 'river', 'dòng sông', 'Phonics /r/ – river'),
  term('boots', 'erasing', 'đang tẩy', 'Phonics /r/ – erasing'),
  term('boots', 'raincoat', 'áo mưa', 'Phonics /r/ – raincoat'),
  term('boots', 'rock', 'hòn đá', 'Phonics /r/ – rock'),
  term('boots', 'car', 'ô tô', 'Phonics /r/ – car'),
  term('boots', 'rabbit', 'con thỏ', 'Phonics /r/ – rabbit'),
].map((item, index) => (index >= 34 ? { ...item, id: `${item.id}-phonics` } : item))

const sunTerms = [
  term('sun', 'jump rope', 'nhảy dây', 'I like to jump rope.'),
  term('sun', 'fly a kite', 'thả diều', 'I don’t like to fly a kite.'),
  term('sun', 'play a game', 'chơi trò chơi', 'They like to play a game.'),
  term('sun', 'play baseball', 'chơi bóng chày', 'He likes to play baseball.'),
  term('sun', 'play basketball', 'chơi bóng rổ'),
  term('sun', 'play tag', 'chơi đuổi bắt', 'Do you like to play tag?'),
  term('sun', 'play soccer', 'chơi bóng đá', 'Let’s play soccer!'),
  term('sun', 'bounce a ball', 'đập bóng nảy'),
  term('sun', 'throw a ball', 'ném bóng'),
  term('sun', 'kick a ball', 'đá bóng'),
  term('sun', 'watch a game', 'xem một trận đấu'),
  term('sun', 'catch a ball', 'bắt bóng'),
  term('sun', 'ride a bike', 'đạp xe', 'I am riding a bike.'),
  term('sun', 'Japan', 'Nhật Bản', 'Amazing playground'),
  term('sun', 'bounce', 'nảy, bật lên'),
  term('sun', 'a playground', 'sân chơi'),
  term('sun', 'amazing', 'tuyệt vời, kì diệu'),
  term('sun', 'fun', 'vui', 'Phonics -u-'),
  term('sun', 'sun', 'mặt trời', 'Phonics -u-'),
  term('sun', 'run', 'chạy', 'Phonics -u-'),
  term('sun', 'jump', 'nhảy', 'Phonics -u-'),
  term('sun', 'bug', 'con bọ', 'Phonics -u-'),
  term('sun', 'puppy', 'chó con', 'Phonics -u-'),
  term('sun', 'cup', 'cái cốc', 'Phonics -u-'),
  term('sun', 'cut', 'cắt', 'Phonics -u-'),
  term('sun', 'duck', 'con vịt', 'Phonics -u-'),
  term('sun', 'under', 'ở dưới', 'Phonics -u-'),
  term('sun', 'up', 'lên trên', 'Phonics -u-'),
  term('sun', 'sum', 'tổng', 'Phonics -u-'),
]

// ---------- II. MATHS ----------

const timeTerms = [
  term('time', 'time', 'thời gian', 'What time is it?'),
  term('time', 'o’clock', '… giờ đúng', 'It is 9 o’clock.'),
]

const measureTerms = [
  term('measure', 'mass', 'khối lượng', 'What is the mass of the dog?'),
  term('measure', 'kilogram(s)', 'ki-lô-gam', '10 kilograms'),
  term('measure', 'capacity', 'thể tích, dung tích', 'What is the capacity of the bottle?'),
  term('measure', 'litre(s)', 'lít', '5 litres'),
  term('measure', 'length', 'độ dài', 'What is the length of the table?'),
  term('measure', 'metre(s)', 'mét', '3 metres'),
]

const geometryTerms = [
  term('geometry', 'point', 'điểm'),
  term('geometry', 'line segment', 'đoạn thẳng', 'This is a line segment.'),
  term('geometry', 'zigzag', 'đường zích-zắc'),
  term('geometry', 'quadrilateral', 'tứ giác'),
  term('geometry', 'cylinder', 'hình trụ', 'This is a cylinder.'),
  term('geometry', 'sphere', 'hình cầu'),
  term('geometry', 'shape', 'hình dạng', 'What shape is this?'),
]

// ---------- III. SCIENCE ----------

const transportTerms = [
  term('transport', 'motorbike', 'xe gắn máy'),
  term('transport', 'bicycle', 'xe đạp'),
  term('transport', 'car', 'xe hơi', 'The car is red.'),
  term('transport', 'bus', 'xe buýt'),
  term('transport', 'truck', 'xe tải'),
  term('transport', 'bigger', 'to hơn'),
  term('transport', 'longer', 'dài hơn'),
  term('transport', 'smaller', 'nhỏ hơn'),
  term('transport', 'plane', 'máy bay', 'The plane travels in the sky.'),
  term('transport', 'boat', 'thuyền'),
  term('transport', 'train', 'tàu hỏa'),
  term('transport', 'on land', 'đường bộ'),
  term('transport', 'on water', 'đường thủy'),
  term('transport', 'in the sky', 'đường hàng không'),
]

const foodTerms = [
  term('food', 'rice', 'cơm'),
  term('food', 'orange', 'quả cam', 'I have an orange for my breakfast.'),
  term('food', 'fish', 'cá'),
  term('food', 'cabbage', 'bắp cải', 'rice and cabbage for my lunch'),
  term('food', 'salmon', 'cá hồi', 'chicken and salmon for my dinner'),
  term('food', 'chicken', 'thịt gà'),
  term('food', 'breakfast', 'bữa sáng'),
  term('food', 'lunch', 'bữa trưa'),
  term('food', 'dinner', 'bữa tối'),
]

const habitatTerms = [
  term('habitat', 'habitat', 'môi trường sống', 'What habitat is it?'),
  term('habitat', 'desert', 'sa mạc', 'The desert is hot.'),
  term('habitat', 'grassland', 'đồng cỏ'),
  term('habitat', 'mountain', 'núi'),
  term('habitat', 'forest', 'rừng'),
  term('habitat', 'pond', 'ao'),
  term('habitat', 'ocean', 'đại dương', 'The ocean is big.'),
  term('habitat', 'river', 'sông'),
  term('habitat', 'swamp', 'đầm lầy'),
]

const plantTerms = [
  term('plants', 'grass', 'cỏ'),
  term('plants', 'pine tree', 'cây thông', 'A pine tree lives in the forest.'),
  term('plants', 'cactus', 'cây xương rồng'),
  term('plants', 'fern', 'cây dương xỉ'),
  term('plants', 'lotus', 'hoa sen'),
  term('plants', 'seagrass', 'cỏ biển'),
  term('plants', 'water lily', 'hoa súng', 'A water lily lives in the pond.'),
  term('plants', 'duckweed', 'bèo tấm'),
]

// ---------- IV. GRAMMAR GOALS ----------

const homeTerms = [
  term('home', 'farm', 'nông trại'), term('home', 'lake', 'hồ'), term('home', 'mountains', 'núi'),
  term('home', 'museum', 'bảo tàng'), term('home', 'river', 'sông'), term('home', 'town', 'thị trấn'),
  term('home', 'village', 'ngôi làng'), term('home', 'near', 'gần'),
]

const hobbyTerms = [
  term('hobbies', 'go to the park', 'đi công viên'),
  term('hobbies', 'watch a film', 'xem phim'),
  term('hobbies', 'wash the dishes', 'rửa bát'),
  term('hobbies', 'do the dishes', 'rửa bát'),
  term('hobbies', 'play chess', 'chơi cờ vua'),
  term('hobbies', 'play board games', 'chơi trò chơi trên bàn cờ'),
  term('hobbies', 'play a video game', 'chơi trò chơi điện tử'),
]

const spaceTerms = [
  term('space', 'moon', 'mặt trăng', 'She is touching the moon.'),
  term('space', 'work out', 'tập thể dục', 'They are working out.'),
  term('space', 'drive', 'lái xe'),
  term('space', 'float', 'trôi lơ lửng', 'I am floating.'),
  term('space', 'look at', 'nhìn vào'),
  term('space', 'touch', 'chạm vào'),
  term('space', 'run', 'chạy'),
  term('space', 'helmet', 'mũ bảo hiểm', 'Put on your helmet!'),
  term('space', 'stand', 'đứng'),
  term('space', 'close', 'đóng'),
  term('space', 'earth', 'Trái Đất'),
  term('space', 'talk', 'nói chuyện'),
  term('space', 'eat', 'ăn'),
]

const festivalTerms = [
  term('festival', 'boots', 'đôi bốt'), term('festival', 'coat', 'áo khoác'), term('festival', 'dress', 'váy liền'),
  term('festival', 'sweater', 'áo len'), term('festival', 'skirt', 'chân váy'), term('festival', 'pants', 'quần dài'),
  term('festival', 'T-shirt', 'áo phông'), term('festival', 'jacket', 'áo khoác', 'He is wearing a jacket.'),
  term('festival', 'take pictures', 'chụp ảnh', 'They are taking photos.'),
  term('festival', 'play the guitar', 'chơi đàn ghi-ta'),
  term('festival', 'eat an apple', 'ăn một quả táo'),
  term('festival', 'talk to my friend', 'nói chuyện với bạn', 'I am talking to my friend.'),
  term('festival', 'dance', 'nhảy múa', 'She is dancing.'),
  term('festival', 'sing a song', 'hát một bài hát'),
  term('festival', 'skateboard', 'trượt ván'),
  term('festival', 'make a snowman', 'nặn người tuyết'),
  term('festival', 'play – playing', 'thêm -ing'),
  term('festival', 'eat – eating', 'thêm -ing'),
  term('festival', 'sing – singing', 'thêm -ing'),
  term('festival', 'skateboard – skateboarding', 'thêm -ing'),
  term('festival', 'take – taking', 'bỏ e, thêm -ing'),
  term('festival', 'dance – dancing', 'bỏ e, thêm -ing'),
  term('festival', 'make – making', 'bỏ e, thêm -ing'),
  term('festival', 'sit – sitting', 'gấp đôi t, thêm -ing'),
  term('festival', 'run – running', 'gấp đôi n, thêm -ing'),
  term('festival', 'swim – swimming', 'gấp đôi m, thêm -ing'),
]

const goingOutTerms = [
  term('going-out', 'a cookie', 'một chiếc bánh quy'), term('going-out', 'cherries', 'quả anh đào'),
  term('going-out', 'potato chips', 'khoai tây chiên lát'), term('going-out', 'a cupcake', 'một chiếc bánh nướng nhỏ'),
  term('going-out', 'a drink', 'một đồ uống'), term('going-out', 'a sandwich', 'một chiếc bánh kẹp', 'I’d like a sandwich.'),
  term('going-out', 'strawberries', 'quả dâu tây'), term('going-out', 'listen to music', 'nghe nhạc'),
  term('going-out', 'go to the cinema', 'đi rạp chiếu phim'), term('going-out', 'go to the museum', 'đi bảo tàng'),
  term('going-out', 'go to the shops', 'đi cửa hàng'), term('going-out', 'go to the mall', 'đi trung tâm mua sắm'),
  term('going-out', 'play basketball', 'chơi bóng rổ'), term('going-out', 'watch TV', 'xem ti-vi'),
  term('going-out', 'paint a picture', 'vẽ một bức tranh'), term('going-out', 'come to my house', 'đến nhà tớ'),
  term('going-out', 'play chess', 'chơi cờ vua'), term('going-out', 'come to my party', 'đến bữa tiệc của tớ'),
  term('going-out', 'watch a movie', 'xem phim'),
]

const andButTerms = [
  term('and-but', 'and', 'và', 'big and it’s got three bedrooms'),
  term('and-but', 'but', 'nhưng', 'a big kitchen, but it hasn’t got a garden'),
  term('and-but', 'has got', 'có', 'It has got a big kitchen.'),
  term('and-but', 'hasn’t got', 'không có', 'It hasn’t got a garden.'),
  term('and-but', 'kitchen', 'nhà bếp'),
  term('and-but', 'garden', 'khu vườn'),
  term('and-but', 'bedrooms', 'các phòng ngủ'),
]

export const TOPICS: Topic[] = [
  {
    id: 'animals', subject: 'english', unit: 'Unit 1', title: 'Animal friends',
    description: 'Con vật, con non, hoạt động và âm D/d.', terms: animalTerms,
    patterns: [
      pattern('animals', 1, 'What is the cat doing?', 'It is eating fish.', 'Một con vật: It is + V-ing.'),
      pattern('animals', 2, 'What are the horses doing?', 'They are running.', 'Nhiều con vật: They are + V-ing.'),
      pattern('animals', 3, 'Are the turtles crawling on the rock?', 'Yes, they are. / No, they aren’t.'),
      pattern('animals', 4, 'Baby elephants are called…', 'Baby elephants are called calves.'),
      pattern('animals', 5, 'Do you want to swim in a river?', 'Yes, I do. / No, I don’t.'),
      pattern('animals', 6, 'What do you want to do?', 'I want to climb a tree.'),
      pattern('animals', 7, 'What does he/she want to do?', 'He/She wants to see the ducks.', 'He/She đi với wants.'),
    ],
  },
  {
    id: 'fun-class', subject: 'english', unit: 'Unit 2', title: 'Fun in class',
    description: 'Đồ dùng học tập, V-ing, Paper Art và âm C/c.', terms: classTerms,
    patterns: [
      pattern('class', 1, 'What are they doing?', 'They are coloring the pictures.'),
      pattern('class', 2, 'What are you doing?', 'We are counting crayons.'),
      pattern('class', 3, 'What are you doing?', 'I’m painting. I’m using a paintbrush.'),
      pattern('class', 4, 'Are there any scissors on the desk?', 'Yes, there are. / No, there aren’t.', 'Nhiều đồ vật: Are there any…?'),
      pattern('class', 5, 'Is there a marker in the bag?', 'Yes, there is. / No, there isn’t.', 'Một đồ vật: Is there a…?'),
    ],
  },
  {
    id: 'boots-suits', subject: 'english', unit: 'Unit 3', title: 'Boots and bathing suits',
    description: 'Thứ trong tuần, thời tiết, quần áo, Bắc Cực và âm /r/.', terms: bootsTerms,
    patterns: [
      pattern('boots', 1, 'What day is it today?', 'It’s Tuesday today.'),
      pattern('boots', 2, 'What is the weather like?', 'It’s cloudy and rainy.'),
      pattern('boots', 3, 'What are you wearing?', 'I am wearing a T-shirt and jeans.'),
      pattern('boots', 4, 'What are they wearing?', 'They are wearing bathing suits.'),
      pattern('boots', 5, 'What is Sue wearing?', 'She is wearing a coat and gloves.'),
      pattern('boots', 6, 'It’s cold.', 'Put on your purple jacket.', 'Trời lạnh: Put on = mặc vào.'),
      pattern('boots', 7, 'It’s hot.', 'Take off your black coat.', 'Trời nóng: Take off = cởi ra.'),
      pattern('boots', 8, 'It’s cloudy.', 'Don’t forget your raincoat.', 'Don’t forget = đừng quên.'),
    ],
  },
  {
    id: 'fun-sun', subject: 'english', unit: 'Unit 4', title: 'Fun in the sun',
    description: 'Trò chơi ngoài trời, like to, can và âm -u-.', terms: sunTerms,
    patterns: [
      pattern('sun', 1, 'What are you doing?', 'I am riding a bike.'),
      pattern('sun', 2, 'What do you like to do?', 'I like to jump rope. / I don’t like to fly a kite.'),
      pattern('sun', 3, 'What do they like to do?', 'They like to play a game.'),
      pattern('sun', 4, 'What does Jack like to do?', 'He likes to play baseball.', 'He/She đi với likes.'),
      pattern('sun', 5, 'Do you like to play tag?', 'Yes, I do. It’s fun. / No, I don’t. It’s boring.'),
      pattern('sun', 6, 'Let’s play soccer!', 'Sure. Sounds like fun. / No, thanks.'),
      pattern('sun', 7, 'Can you ride a bike?', 'Yes, I can. / No, I can’t.'),
      pattern('sun', 8, 'Can she play soccer?', 'Yes, she can. / No, she can’t.'),
    ],
  },
  {
    id: 'math-time', subject: 'math', unit: 'Unit 1', title: 'Time',
    description: 'Nói giờ đúng với o’clock.', terms: timeTerms,
    patterns: [
      pattern('time', 1, 'What time is it?', 'It is 9 o’clock.', 'Giờ đúng: It is + số + o’clock.'),
    ],
  },
  {
    id: 'math-measure', subject: 'math', unit: 'Unit 2', title: 'Measurement',
    description: 'Đo khối lượng, thể tích và chiều dài.', terms: measureTerms,
    patterns: [
      pattern('measure', 1, 'What is the mass of the dog?', 'The mass of the dog is 10 kilograms.'),
      pattern('measure', 2, 'What is the capacity of the bottle?', 'The capacity of the bottle is 5 litres.'),
      pattern('measure', 3, 'What is the length of the table?', 'The length of the table is 3 metres.'),
    ],
  },
  {
    id: 'math-geometry', subject: 'math', unit: 'Unit 3', title: 'Geometry',
    description: 'Điểm, đoạn thẳng, đường zích-zắc, tứ giác, hình trụ, hình cầu.', terms: geometryTerms,
    patterns: [
      pattern('geometry', 1, 'What is this?', 'This is a line segment.'),
      pattern('geometry', 2, 'What shape is this?', 'This is a cylinder.'),
    ],
  },
  {
    id: 'transport', subject: 'science', unit: 'Unit 1', title: 'Transportation',
    description: 'Phương tiện, so sánh và nơi di chuyển.', terms: transportTerms,
    patterns: [
      pattern('transport', 1, 'What colour is the car?', 'The car is red.'),
      pattern('transport', 2, 'Where does the plane travel?', 'The plane travels in the sky.'),
    ],
  },
  {
    id: 'common-food', subject: 'science', unit: 'Unit 2', title: 'Common foods',
    description: 'Thực phẩm phổ biến trong ba bữa ăn.', terms: foodTerms,
    patterns: [
      pattern('food', 1, 'What do you have for breakfast?', 'I have an orange for my breakfast.'),
      pattern('food', 2, 'What do you have for lunch?', 'I have rice and cabbage for my lunch.'),
      pattern('food', 3, 'What do you have for dinner?', 'I have chicken and salmon for my dinner.'),
    ],
  },
  {
    id: 'habitats', subject: 'science', unit: 'Unit 3', title: 'Natural habitats',
    description: 'Môi trường sống trên cạn và dưới nước.', terms: habitatTerms,
    patterns: [
      pattern('habitat', 1, 'What habitat is it?', 'It’s a desert. The desert is hot.', 'Trên cạn: desert, grassland, mountain, forest.'),
      pattern('habitat', 2, 'What habitat is it?', 'It is an ocean. The ocean is big.', 'Dưới nước: pond, ocean, river, swamp.'),
    ],
  },
  {
    id: 'plants', subject: 'science', unit: 'Unit 4', title: 'Plants and their habitats',
    description: 'Thực vật trên cạn và thực vật dưới nước.', terms: plantTerms,
    patterns: [
      pattern('plants', 1, 'What plant is it?', 'It’s a pine tree. A pine tree lives in the forest.', 'Trên cạn: grass, pine tree, cactus, fern.'),
      pattern('plants', 2, 'What plant is it?', 'It’s a water lily. A water lily lives in the pond.', 'Dưới nước: lotus, seagrass, water lily, duckweed.'),
    ],
  },
  {
    id: 'my-home', subject: 'grammar', unit: 'Unit 1', title: 'My home',
    description: 'Nơi chốn và There is / There are.', terms: homeTerms,
    patterns: [
      pattern('home', 1, 'Talk about stores.', 'There are some stores.'),
      pattern('home', 2, 'Talk about farms.', 'There aren’t any farms.'),
      pattern('home', 3, 'Are there any lions?', 'Yes, there are. / No, there aren’t.'),
      pattern('home', 4, 'Is there any milk?', 'Yes, there is. / No, there isn’t.'),
    ],
  },
  {
    id: 'hobbies', subject: 'grammar', unit: 'Unit 7', title: 'My hobbies',
    description: 'Sở thích và lời rủ Let’s…', terms: hobbyTerms,
    patterns: [
      pattern('hobbies', 1, 'Let’s watch a movie.', 'Good idea. / No, thanks. I don’t like watching a movie.', 'don’t like + V-ing'),
    ],
  },
  {
    id: 'life-space', subject: 'grammar', unit: 'Unit 8', title: 'Life in space',
    description: 'Câu khẳng định, phủ định và dạng viết tắt.', terms: spaceTerms,
    patterns: [
      pattern('space', 1, 'What is she/he doing?', 'She/He is touching the moon.'),
      pattern('space', 2, 'What are they doing?', 'They are working out.'),
      pattern('space', 3, 'What are you doing?', 'I am floating.'),
      pattern('space', 4, 'Viết tắt', 'He is = He’s · She is = She’s · They are = They’re · I am = I’m'),
      pattern('space', 5, 'Phủ định', 'She/He isn’t touching the moon.', 'isn’t = is not'),
      pattern('space', 6, 'Phủ định', 'They aren’t working out.', 'aren’t = are not'),
      pattern('space', 7, 'Phủ định', 'I’m not floating.'),
    ],
  },
  {
    id: 'school-festival', subject: 'grammar', unit: 'Unit 9', title: 'Our school festival',
    description: 'Quần áo, hoạt động lễ hội, câu mệnh lệnh và V-ing.', terms: festivalTerms,
    patterns: [
      pattern('festival', 1, 'Câu mệnh lệnh', 'Walk! Don’t run!'),
      pattern('festival', 2, 'Câu mệnh lệnh', 'Put on your helmet!'),
      pattern('festival', 3, 'What are you wearing?', 'I am wearing a coat.'),
      pattern('festival', 4, 'What is he/she wearing?', 'He/She is wearing a jacket.'),
      pattern('festival', 5, 'What are they wearing?', 'They’re wearing boots.'),
      pattern('festival', 6, 'What are you doing?', 'I am talking to my friend.'),
      pattern('festival', 7, 'What is he/she doing?', 'He/She is dancing.'),
      pattern('festival', 8, 'What are they doing?', 'They are taking photos.'),
      pattern('festival', 9, 'Are you enjoying the trip?', 'Yes, I am. / No, I’m not.'),
      pattern('festival', 10, 'Is it raining?', 'Yes, it is. / No, it isn’t.'),
    ],
  },
  {
    id: 'going-out', subject: 'grammar', unit: 'Unit 10', title: 'Going out',
    description: 'Gọi món, mời đồ ăn và rủ đi chơi.', terms: goingOutTerms,
    patterns: [
      pattern('going-out', 1, 'Gọi món', 'I’d like a sandwich.', 'I’d like = I would like'),
      pattern('going-out', 2, 'Would you like some cherries?', 'Yes, please. / No, thank you.'),
      pattern('going-out', 3, 'Would you like to watch a movie?', 'Yes, please. / No, thanks.'),
    ],
  },
  {
    id: 'and-but', subject: 'grammar', unit: 'Review 2', title: 'and, but',
    description: 'Nối hai ý bằng and (và) và but (nhưng).', terms: andButTerms,
    patterns: [
      pattern('and-but', 1, 'and – nối hai ý giống nhau', 'John’s house is big and it’s got three bedrooms.'),
      pattern('and-but', 2, 'but – nối hai ý trái ngược', 'John’s house has got a big kitchen, but it hasn’t got a garden.'),
    ],
  },
]

export const STUDY_PLAN: StudyDay[] = [
  { date: '2026-12-05', shortDate: '05/12', title: 'Animal friends', focus: 'Con vật, con non, want to, âm D/d', topicIds: ['animals'], minutes: 18 },
  { date: '2026-12-06', shortDate: '06/12', title: 'Fun in class', focus: 'Đồ dùng học tập, V-ing, there is/are, âm C/c', topicIds: ['fun-class'], minutes: 18 },
  { date: '2026-12-07', shortDate: '07/12', title: 'Boots & bathing suits', focus: 'Thứ, thời tiết, quần áo, âm /r/', topicIds: ['boots-suits'], minutes: 20 },
  { date: '2026-12-08', shortDate: '08/12', title: 'Fun in the sun', focus: 'Trò chơi, like to, can, âm -u-', topicIds: ['fun-sun'], minutes: 20 },
  { date: '2026-12-09', shortDate: '09/12', title: 'Math day', focus: 'Time · Measurement · Geometry', topicIds: ['math-time', 'math-measure', 'math-geometry'], minutes: 18 },
  { date: '2026-12-10', shortDate: '10/12', title: 'Science 1', focus: 'Transportation · Common foods', topicIds: ['transport', 'common-food'], minutes: 18 },
  { date: '2026-12-11', shortDate: '11/12', title: 'Science 2', focus: 'Natural habitats · Plants', topicIds: ['habitats', 'plants'], minutes: 18 },
  { date: '2026-12-12', shortDate: '12/12', title: 'Grammar 1', focus: 'My home · My hobbies · Life in space', topicIds: ['my-home', 'hobbies', 'life-space'], minutes: 20 },
  { date: '2026-12-13', shortDate: '13/12', title: 'Grammar 2', focus: 'School festival · Going out · and/but', topicIds: ['school-festival', 'going-out', 'and-but'], minutes: 20 },
  { date: '2026-12-14', shortDate: '14/12', title: 'Luyện 4 kỹ năng', focus: 'Unit 1–2: Nghe · Nói · Đọc · Viết', topicIds: ['animals', 'fun-class'], minutes: 20 },
  { date: '2026-12-15', shortDate: '15/12', title: 'Tổng ôn Tiếng Anh', focus: 'Unit 3–4 + 10 câu English', topicIds: ['boots-suits', 'fun-sun'], minutes: 20 },
  { date: '2026-12-16', shortDate: '16/12', title: 'Thi Tiếng Anh', focus: 'Sáng thi English · Chiều ôn nhẹ Toán – Khoa học', topicIds: ['math-measure', 'math-geometry', 'habitats', 'plants'], minutes: 15 },
  { date: '2026-12-17', shortDate: '17/12', title: 'Thi Toán – Khoa học', focus: 'Chiều ôn nhẹ Ngữ pháp', topicIds: ['life-space', 'school-festival', 'going-out'], minutes: 15 },
  { date: '2026-12-18', shortDate: '18/12', title: 'Thi Bổ trợ ngữ pháp', focus: 'Đọc kỹ câu hỏi · Viết cẩn thận · Tự tin', topicIds: [], minutes: 8 },
]

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // English
  { id: 'e1', subject: 'english', skill: 'Nghe', prompt: 'Con nghe được con vật nào?', audio: 'turtle', options: ['turtle', 'chicken', 'horse'], answer: 'turtle', explanation: 'Turtle là con rùa.' },
  { id: 'e2', subject: 'english', skill: 'Đọc', prompt: 'Baby dogs are called…', options: ['puppies', 'kittens', 'calves'], answer: 'puppies', explanation: 'Chó con là puppies.' },
  { id: 'e3', subject: 'english', skill: 'Viết', prompt: 'He ___ to see the ducks.', options: ['wants', 'want', 'wanting'], answer: 'wants', explanation: 'He/She đi với wants.' },
  { id: 'e4', subject: 'english', skill: 'Đọc', prompt: 'Is there a marker in the bag?', options: ['Yes, there is.', 'Yes, there are.', 'Yes, it does.'], answer: 'Yes, there is.', explanation: 'Is there…? trả lời Yes, there is / No, there isn’t.' },
  { id: 'e5', subject: 'english', skill: 'Viết', prompt: 'cut → …', options: ['cutting', 'cuting', 'cutin'], answer: 'cutting', explanation: 'cut gấp đôi t rồi thêm -ing.' },
  { id: 'e6', subject: 'english', skill: 'Nghe', prompt: 'Con nghe được thời tiết nào?', audio: 'stormy', options: ['stormy', 'sunny', 'snowy'], answer: 'stormy', explanation: 'Stormy là có bão.' },
  { id: 'e7', subject: 'english', skill: 'Đọc', prompt: 'It’s cold. ___ your purple jacket.', options: ['Put on', 'Take off', 'Don’t forget'], answer: 'Put on', explanation: 'Trời lạnh thì mặc áo vào: Put on.' },
  { id: 'e8', subject: 'english', skill: 'Đọc', prompt: 'It’s hot. ___ your black coat.', options: ['Take off', 'Put on', 'Wear'], answer: 'Take off', explanation: 'Trời nóng thì cởi áo ra: Take off.' },
  { id: 'e9', subject: 'english', skill: 'Nói', prompt: 'Con nói to câu trả lời đúng: What day is it today?', options: ['It’s Tuesday today.', 'It’s cloudy today.', 'It’s a T-shirt.'], answer: 'It’s Tuesday today.', explanation: 'Hỏi thứ thì trả lời bằng tên thứ. Con nói lại cả câu nhé!' },
  { id: 'e10', subject: 'english', skill: 'Viết', prompt: 'Jack ___ to play baseball.', options: ['likes', 'like', 'liking'], answer: 'likes', explanation: 'He (Jack) đi với likes.' },
  { id: 'e11', subject: 'english', skill: 'Đọc', prompt: 'Do you like to play tag?', options: ['Yes, I do. It’s fun.', 'Yes, I can.', 'Yes, it is.'], answer: 'Yes, I do. It’s fun.', explanation: 'Do you…? trả lời Yes, I do / No, I don’t.' },
  { id: 'e12', subject: 'english', skill: 'Nói', prompt: 'Bạn rủ “Let’s play soccer!”. Con nói to lời đồng ý:', options: ['Sure. Sounds like fun.', 'Yes, I am.', 'It’s boring.'], answer: 'Sure. Sounds like fun.', explanation: 'Đồng ý lời rủ: Sure. Sounds like fun.' },
  { id: 'e13', subject: 'english', skill: 'Đọc', prompt: 'Can she play soccer?', options: ['Yes, she can.', 'Yes, she does.', 'Yes, she is.'], answer: 'Yes, she can.', explanation: 'Can…? trả lời Yes, she can / No, she can’t.' },
  { id: 'e14', subject: 'english', skill: 'Nghe', prompt: 'Từ nào có âm /r/ ở đầu?', audio: 'rabbit', options: ['rabbit', 'bug', 'duck'], answer: 'rabbit', explanation: 'Rabbit bắt đầu bằng âm /r/.' },
  { id: 'e15', subject: 'english', skill: 'Đọc', prompt: 'Từ nào có âm -u-?', options: ['bug', 'rock', 'desk'], answer: 'bug', explanation: 'b-u-g có âm u ngắn.' },
  // Math
  { id: 'm1', subject: 'math', skill: 'Đọc', prompt: 'What time is it? (9:00)', options: ['It is 9 o’clock.', 'It is 9 metres.', 'It is 9 litres.'], answer: 'It is 9 o’clock.', explanation: 'Giờ đúng dùng o’clock.' },
  { id: 'm2', subject: 'math', skill: 'Viết', prompt: 'The mass of the dog is 10 ___.', options: ['kilograms', 'litres', 'metres'], answer: 'kilograms', explanation: 'Khối lượng đo bằng kilograms.' },
  { id: 'm3', subject: 'math', skill: 'Viết', prompt: 'The capacity of the bottle is 5 ___.', options: ['litres', 'kilograms', 'metres'], answer: 'litres', explanation: 'Thể tích đo bằng litres.' },
  { id: 'm4', subject: 'math', skill: 'Viết', prompt: 'The length of the table is 3 ___.', options: ['metres', 'litres', 'kilograms'], answer: 'metres', explanation: 'Chiều dài đo bằng metres.' },
  { id: 'm5', subject: 'math', skill: 'Đọc', prompt: '“capacity” nghĩa là…', options: ['thể tích', 'khối lượng', 'chiều dài'], answer: 'thể tích', explanation: 'capacity = thể tích, dung tích.' },
  { id: 'm6', subject: 'math', skill: 'Đọc', prompt: 'What is the ___ of the dog? – 10 kilograms.', options: ['mass', 'length', 'capacity'], answer: 'mass', explanation: 'Hỏi cân nặng dùng mass.' },
  { id: 'm7', subject: 'math', skill: 'Đọc', prompt: 'Hình có 4 cạnh gọi là…', options: ['quadrilateral', 'sphere', 'point'], answer: 'quadrilateral', explanation: 'quadrilateral = tứ giác.' },
  { id: 'm8', subject: 'math', skill: 'Đọc', prompt: 'Quả bóng có dạng…', options: ['sphere', 'cylinder', 'line segment'], answer: 'sphere', explanation: 'sphere = hình cầu.' },
  { id: 'm9', subject: 'math', skill: 'Nghe', prompt: 'Con nghe được từ nào?', audio: 'cylinder', options: ['cylinder', 'sphere', 'zigzag'], answer: 'cylinder', explanation: 'cylinder = hình trụ.' },
  { id: 'm10', subject: 'math', skill: 'Đọc', prompt: 'What is this? (một đoạn thẳng nối 2 điểm)', options: ['This is a line segment.', 'This is a zigzag.', 'This is a sphere.'], answer: 'This is a line segment.', explanation: 'line segment = đoạn thẳng.' },
  { id: 'm11', subject: 'math', skill: 'Viết', prompt: 'What ___ is this? – This is a cylinder.', options: ['shape', 'time', 'mass'], answer: 'shape', explanation: 'Hỏi hình dạng: What shape is this?' },
  // Science
  { id: 's1', subject: 'science', skill: 'Đọc', prompt: 'The plane travels…', options: ['in the sky', 'on water', 'on land'], answer: 'in the sky', explanation: 'Máy bay đi đường hàng không.' },
  { id: 's2', subject: 'science', skill: 'Đọc', prompt: 'Phương tiện nào đi on water?', options: ['boat', 'bus', 'truck'], answer: 'boat', explanation: 'Thuyền đi đường thủy.' },
  { id: 's3', subject: 'science', skill: 'Nghe', prompt: 'Con nghe được phương tiện nào?', audio: 'motorbike', options: ['motorbike', 'bicycle', 'train'], answer: 'motorbike', explanation: 'motorbike = xe gắn máy.' },
  { id: 's4', subject: 'science', skill: 'Viết', prompt: 'I have an orange for my ___.', options: ['breakfast', 'dinner', 'pond'], answer: 'breakfast', explanation: 'Mẫu câu: an orange for my breakfast.' },
  { id: 's5', subject: 'science', skill: 'Đọc', prompt: 'I have chicken and ___ for my dinner.', options: ['salmon', 'desert', 'cactus'], answer: 'salmon', explanation: 'Mẫu câu: chicken and salmon for my dinner.' },
  { id: 's6', subject: 'science', skill: 'Đọc', prompt: 'The desert is…', options: ['hot', 'big and wet', 'snowy'], answer: 'hot', explanation: 'Sa mạc thì nóng: The desert is hot.' },
  { id: 's7', subject: 'science', skill: 'Đọc', prompt: 'Môi trường sống nào ở dưới nước?', options: ['swamp', 'grassland', 'mountain'], answer: 'swamp', explanation: 'swamp = đầm lầy, môi trường dưới nước.' },
  { id: 's8', subject: 'science', skill: 'Nghe', prompt: 'Con nghe được môi trường sống nào?', audio: 'ocean', options: ['ocean', 'forest', 'desert'], answer: 'ocean', explanation: 'ocean = đại dương. The ocean is big.' },
  { id: 's9', subject: 'science', skill: 'Viết', prompt: 'A pine tree lives in the ___.', options: ['forest', 'pond', 'ocean'], answer: 'forest', explanation: 'Cây thông sống trong rừng.' },
  { id: 's10', subject: 'science', skill: 'Đọc', prompt: 'A water lily lives in the…', options: ['pond', 'desert', 'mountain'], answer: 'pond', explanation: 'Hoa súng sống ở ao.' },
  { id: 's11', subject: 'science', skill: 'Đọc', prompt: 'Cây nào sống trên cạn?', options: ['cactus', 'duckweed', 'seagrass'], answer: 'cactus', explanation: 'Cây xương rồng sống trên cạn.' },
  { id: 's12', subject: 'science', skill: 'Đọc', prompt: '“lotus” là…', options: ['hoa sen', 'cây dương xỉ', 'bèo tấm'], answer: 'hoa sen', explanation: 'lotus = hoa sen.' },
  // Grammar
  { id: 'g1', subject: 'grammar', skill: 'Viết', prompt: 'There ___ some stores.', options: ['are', 'is', 'am'], answer: 'are', explanation: 'stores số nhiều dùng are.' },
  { id: 'g2', subject: 'grammar', skill: 'Đọc', prompt: 'Is there any milk?', options: ['Yes, there is.', 'Yes, there are.', 'Yes, I do.'], answer: 'Yes, there is.', explanation: 'Is there…? trả lời Yes, there is.' },
  { id: 'g3', subject: 'grammar', skill: 'Đọc', prompt: 'Let’s watch a movie. (Con không thích)', options: ['No, thanks. I don’t like watching a movie.', 'Good idea.', 'Yes, I am.'], answer: 'No, thanks. I don’t like watching a movie.', explanation: 'Từ chối: No, thanks. I don’t like + V-ing.' },
  { id: 'g4', subject: 'grammar', skill: 'Viết', prompt: 'They ___ working out.', options: ['aren’t', 'isn’t', 'not'], answer: 'aren’t', explanation: 'They đi với aren’t (are not).' },
  { id: 'g5', subject: 'grammar', skill: 'Viết', prompt: 'She ___ touching the moon.', options: ['isn’t', 'aren’t', 'don’t'], answer: 'isn’t', explanation: 'She đi với isn’t (is not).' },
  { id: 'g6', subject: 'grammar', skill: 'Đọc', prompt: 'They are = …', options: ['They’re', 'They’s', 'Theyr'], answer: 'They’re', explanation: 'They are viết tắt là They’re.' },
  { id: 'g7', subject: 'grammar', skill: 'Đọc', prompt: 'Walk! Don’t ___!', options: ['run', 'running', 'runs'], answer: 'run', explanation: 'Câu mệnh lệnh: Don’t + động từ nguyên mẫu.' },
  { id: 'g8', subject: 'grammar', skill: 'Viết', prompt: 'swim → …', options: ['swimming', 'swiming', 'swimeing'], answer: 'swimming', explanation: 'swim gấp đôi m rồi thêm -ing.' },
  { id: 'g9', subject: 'grammar', skill: 'Viết', prompt: 'make → …', options: ['making', 'makeing', 'makking'], answer: 'making', explanation: 'make bỏ e rồi thêm -ing.' },
  { id: 'g10', subject: 'grammar', skill: 'Đọc', prompt: 'Is it raining?', options: ['Yes, it is.', 'Yes, I am.', 'Yes, there is.'], answer: 'Yes, it is.', explanation: 'Is it…? trả lời Yes, it is / No, it isn’t.' },
  { id: 'g11', subject: 'grammar', skill: 'Đọc', prompt: 'Are you enjoying the trip?', options: ['No, I’m not.', 'No, I don’t.', 'No, it isn’t.'], answer: 'No, I’m not.', explanation: 'Are you…? trả lời Yes, I am / No, I’m not.' },
  { id: 'g12', subject: 'grammar', skill: 'Đọc', prompt: 'Would you like some cherries?', options: ['Yes, please.', 'Yes, I do.', 'Yes, there are.'], answer: 'Yes, please.', explanation: 'Lời mời Would you like…? đáp Yes, please.' },
  { id: 'g13', subject: 'grammar', skill: 'Viết', prompt: 'The house has got a big kitchen, ___ it hasn’t got a garden.', options: ['but', 'and', 'or'], answer: 'but', explanation: 'Hai ý trái ngược dùng but.' },
  { id: 'g14', subject: 'grammar', skill: 'Viết', prompt: 'John’s house is big ___ it’s got three bedrooms.', options: ['and', 'but', 'so'], answer: 'and', explanation: 'Hai ý cùng hướng dùng and.' },
]

export const ALL_TERMS = TOPICS.flatMap((topic) => topic.terms)
export const ALL_PATTERNS = TOPICS.flatMap((topic) => topic.patterns)

// ---------- Pre-rendered audio (public/audio/final/*.mp3) ----------

const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

/** Chuyển văn bản hiển thị thành câu đọc tự nhiên cho TTS. */
export function speakableText(text: string): string {
  return text
    .replace(/\(s\)/g, 's')
    .replace(/([.!?])?\s+\/\s+/g, (_, mark: string | undefined) => `${mark ?? '.'} `)
    .replace(/(\w)\/\s*(\w)/g, '$1 or $2')
    .replace(/\s+[–-]\s+/g, ', ')
    .replace(/\s*=\s*/g, ', ')
    .replace(/\s*·\s*/g, '. ')
    .replace(/…/g, '')
    .replace(/___/g, 'blank')
    .trim()
}

export const isEnglishText = (text: string) => !VIETNAMESE.test(text)

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const termAudioKey = (item: Term) => `final/${item.id}`
export const patternQuestionKey = (item: Pattern) => `final/${item.id}-q`
export const patternAnswerKey = (item: Pattern) => `final/${item.id}-a`
export const quizAudioKey = (word: string) => `final/quiz-${slug(word)}`

export interface AudioClip { key: string; text: string }

export function audioClips(): AudioClip[] {
  const clips = new Map<string, string>()
  for (const topic of TOPICS) {
    for (const item of topic.terms) clips.set(termAudioKey(item), speakableText(item.en))
    for (const item of topic.patterns) {
      if (isEnglishText(item.question)) clips.set(patternQuestionKey(item), speakableText(item.question))
      clips.set(patternAnswerKey(item), speakableText(item.answer))
    }
  }
  for (const question of QUIZ_QUESTIONS) {
    if (question.audio) clips.set(quizAudioKey(question.audio), question.audio)
  }
  return [...clips].map(([key, text]) => ({ key, text }))
}
