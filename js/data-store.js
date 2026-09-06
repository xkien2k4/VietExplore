/**
 * Vietnam Travel, Food & Culture - Data Store & Repository (js/data-store.js)
 * Cung cấp dữ liệu phong phú về Du lịch, Ẩm thực, Quán ăn, Văn hóa Việt Nam
 * và cơ chế đồng bộ linh hoạt giữa Cloud Firestore và LocalStorage Fallback.
 */

import { db, isPlaceholderConfig } from "./firebase-config.js";
import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from "firebase/firestore";

// Danh mục Tỉnh / Thành phố tiêu biểu
export const PROVINCES = [
  { id: "hanoi", name: "Hà Nội", region: "Bắc" },
  { id: "quangninh", name: "Quảng Ninh", region: "Bắc" },
  { id: "laocai", name: "Lào Cai (Sa Pa)", region: "Bắc" },
  { id: "ninhbinh", name: "Ninh Bình", region: "Bắc" },
  { id: "hagiang", name: "Hà Giang", region: "Bắc" },
  { id: "hue", name: "Thừa Thiên Huế", region: "Trung" },
  { id: "danang", name: "Đà Nẵng", region: "Trung" },
  { id: "quangnam", name: "Quảng Nam (Hội An)", region: "Trung" },
  { id: "lamdong", name: "Lâm Đồng (Đà Lạt)", region: "Tây Nguyên" },
  { id: "hcm", name: "TP. Hồ Chí Minh", region: "Nam" },
  { id: "cantho", name: "Cần Thơ", region: "Nam" },
  { id: "kiengiang", name: "Kiên Giang (Phú Quốc)", region: "Nam" }
];

// Dữ liệu mẫu Địa điểm du lịch (Đi đâu?)
export const INITIAL_DESTINATIONS = [
  {
    id: "dest-1",
    name: "Vịnh Hạ Long",
    province: "Quảng Ninh",
    region: "Bắc",
    category: "danh-lam", // danh-lam, di-tich, bien-dao, nui-rung, check-in, vui-choi
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    description: "Kỳ quan thiên nhiên thế giới được UNESCO công nhận, nổi tiếng với hàng ngàn hòn đảo đá vôi kỳ vĩ nổi trên làn nước xanh ngọc bích tuyệt đẹp.",
    highlights: ["Chèo thuyền kayak qua hang Luồn", "Ngắm hoàng hôn từ du thuyền 5 sao", "Thăm hang Sửng Sốt hùng vĩ", "Tắm biển đảo Ti Tốp"],
    location: "Thành phố Hạ Long, Quảng Ninh",
    lat: 20.9101,
    lng: 107.1839,
    ticketPrice: 290000,
    priceDisplay: "290.000 VNĐ / vé tham quan",
    openingHours: "07:00 - 17:30 hằng ngày",
    bestTime: "Tháng 4 - Tháng 6 & Tháng 9 - Tháng 11",
    rating: 4.9,
    reviewsCount: 1420,
    isFeatured: true
  },
  {
    id: "dest-2",
    name: "Phố cổ Hội An",
    province: "Quảng Nam",
    region: "Trung",
    category: "check-in",
    image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    description: "Đô thị cổ được bảo tồn nguyên vẹn với những dãy nhà sơn vàng phủ rêu phong, hoa giấy rực rỡ và muôn sắc đèn lồng lung linh bên bờ sông Hoài.",
    highlights: ["Check-in Chùa Cầu cổ kính", "Thả hoa đăng trên sông Hoài", "Thưởng thức Cao Lầu & Bánh mì Phượng", "May đo áo dài lấy ngay trong ngày"],
    location: "Thành phố Hội An, Quảng Nam",
    lat: 15.8801,
    lng: 108.3380,
    ticketPrice: 120000,
    priceDisplay: "120.000 VNĐ / vé tham quan di tích",
    openingHours: "Mở cửa tự do cả ngày",
    bestTime: "Tháng 2 - Tháng 4 (tiết trời mát mẻ)",
    rating: 4.8,
    reviewsCount: 2310,
    isFeatured: true
  },
  {
    id: "dest-3",
    name: "Quần thể danh thắng Tràng An",
    province: "Ninh Bình",
    region: "Bắc",
    category: "danh-lam",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1200&q=80",
    description: "Di sản thế giới kép đầu tiên tại Đông Nam Á với non nước hữu tình, hệ thống hang động xuyên thủy và những thung lũng ngập nước bình yên.",
    highlights: ["Đi thuyền nan ngắm phong cảnh 'Hạ Long trên cạn'", "Thăm bối cảnh phim Kong Skull Island", "Hành hương đền Trình, đền Trần", "Chụp ảnh tại Hang Múa"],
    location: "Huyện Hoa Lư, Ninh Bình",
    lat: 20.2506,
    lng: 105.9080,
    ticketPrice: 250000,
    priceDisplay: "250.000 VNĐ / người (bao gồm thuyền)",
    openingHours: "07:00 - 17:00",
    bestTime: "Tháng 1 - Tháng 3 (mùa lễ hội) & Tháng 5 - 6 (mùa lúa chín)",
    rating: 4.8,
    reviewsCount: 980,
    isFeatured: true
  },
  {
    id: "dest-4",
    name: "Quần thể Di tích Cố đô Huế",
    province: "Thừa Thiên Huế",
    region: "Trung",
    category: "di-tich",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80",
    description: "Biểu tượng lịch sử triều Nguyễn với Đại Nội nguy nga, Ngọ Môn tráng lệ, lăng tẩm các vị vua và nét trầm mặc thi vị bên dòng sông Hương thơ mộng.",
    highlights: ["Khám phá Hoàng thành & Tử Cấm Thành", "Chiêm bái lăng Khải Định lộng lẫy", "Thưởng thức ca Huế trên thuyền rồng sông Hương", "Thăm Chùa Thiên Mụ cổ kính"],
    location: "Thành phố Huế, Thừa Thiên Huế",
    lat: 16.4699,
    lng: 107.5779,
    ticketPrice: 200000,
    priceDisplay: "200.000 VNĐ / vé Đại Nội",
    openingHours: "07:30 - 17:30",
    bestTime: "Tháng 1 - Tháng 4 (khí hậu dịu mát)",
    rating: 4.7,
    reviewsCount: 1120,
    isFeatured: true
  },
  {
    id: "dest-5",
    name: "Đèo Mã Pí Lèng & Sông Nho Quế",
    province: "Hà Giang",
    region: "Bắc",
    category: "nui-rung",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    description: "Một trong 'Tứ đại đỉnh đèo' hiểm trở và hùng vĩ bậc nhất Việt Nam, nhìn xuống hẻm vực Tu Sản sâu thăm thẳm và dòng sông Nho Quế màu xanh ngọc bích.",
    highlights: ["Đi thuyền máy xuôi dòng sông Nho Quế", "Chinh phục cung đường Hạnh Phúc", "Check-in mỏm đá tử thần Mã Pí Lèng", "Ngắm mùa hoa tam giác mạch"],
    location: "Huyện Mèo Vạc & Đồng Văn, Hà Giang",
    lat: 23.2389,
    lng: 105.4194,
    ticketPrice: 120000,
    priceDisplay: "120.000 VNĐ / vé thuyền sông Nho Quế",
    openingHours: "Mở cửa tự do cả ngày",
    bestTime: "Tháng 10 - Tháng 12 (mùa hoa tam giác mạch)",
    rating: 4.9,
    reviewsCount: 890,
    isFeatured: true
  },
  {
    id: "dest-6",
    name: "Bà Nà Hills & Cầu Vàng Đà Nẵng",
    province: "Đà Nẵng",
    region: "Trung",
    category: "vui-choi",
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
    description: "Tổ hợp giải trí trên đỉnh núi Chúa nổi tiếng toàn cầu với Cầu Vàng được nâng đỡ bởi đôi bàn tay khổng lồ, khí hậu 4 mùa trong 1 ngày và Làng Pháp cổ kính.",
    highlights: ["Sải bước trên Cầu Vàng biểu tượng", "Trải nghiệm hệ thống cáp treo đạt kỷ lục thế giới", "Khám phá Làng Pháp và Fantasy Park", "Thưởng thức hầm rượu cổ Debay"],
    location: "Huyện Hòa Vang, Đà Nẵng",
    lat: 15.9988,
    lng: 107.9942,
    ticketPrice: 900000,
    priceDisplay: "900.000 VNĐ / người lớn (cáp treo)",
    openingHours: "08:00 - 21:00",
    bestTime: "Tháng 3 - Tháng 9",
    rating: 4.8,
    reviewsCount: 3100,
    isFeatured: true
  },
  {
    id: "dest-7",
    name: "Quần đảo Phú Quốc & Bãi Sao",
    province: "Kiên Giang",
    region: "Nam",
    category: "bien-dao",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    description: "Đảo Ngọc Tây Nam với bờ cát trắng mịn màng như kem, rạn san hô rực rỡ, hoàng hôn đỏ rực tại Sunset Sanato và những khu nghỉ dưỡng hàng đầu thế giới.",
    highlights: ["Tắm biển tại Bãi Sao nước trong vắt", "Lặn ngắm san hô tại quần đảo An Thới", "Đi cáp treo Hòn Thơm vượt biển dài nhất", "Thưởng thức ghẹ Hàm Ninh tươi sống"],
    location: "Thành phố Phú Quốc, Kiên Giang",
    lat: 10.2899,
    lng: 103.9840,
    ticketPrice: 0,
    priceDisplay: "Miễn phí bãi biển / Tour đảo từ 500.000 VNĐ",
    openingHours: "Tự do cả ngày",
    bestTime: "Tháng 11 - Tháng 4 (mùa khô biển êm)",
    rating: 4.8,
    reviewsCount: 1850,
    isFeatured: true
  },
  {
    id: "dest-8",
    name: "Dinh Độc Lập & Bưu điện Sài Gòn",
    province: "TP. Hồ Chí Minh",
    region: "Nam",
    category: "di-tich",
    image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80",
    description: "Dấu ấn kiến trúc lịch sử giữa lòng trung tâm Sài Gòn sôi động, chứng kiến những thời khắc trọng đại của dân tộc và nét giao thoa văn hóa Đông Dương.",
    highlights: ["Thăm các phòng họp nội các và boongke ngầm Dinh Độc Lập", "Chụp ảnh tại Bưu điện Trung tâm kiến trúc Pháp cổ", "Check-in Nhà thờ Đức Bà cổ kính", "Thưởng thức cà phê bệt công viên 30/4"],
    location: "Quận 1, Thành phố Hồ Chí Minh",
    lat: 10.7770,
    lng: 106.6953,
    ticketPrice: 65000,
    priceDisplay: "65.000 VNĐ / vé tham quan Dinh",
    openingHours: "08:00 - 16:30",
    bestTime: "Quanh năm (đẹp nhất từ Tháng 12 - Tháng 4)",
    rating: 4.7,
    reviewsCount: 1680,
    isFeatured: false
  }
];

// Dữ liệu mẫu Ẩm thực (Ăn gì?)
export const INITIAL_FOODS = [
  {
    id: "food-1",
    name: "Phở Bò Hà Nội",
    category: "truyen-thong", // truyen-thong, street-food, do-uong, dac-san, theo-mua
    region: "Bắc",
    province: "Hà Nội",
    origin: "Nam Định & Hà Nội đầu thế kỷ 20",
    priceRange: "45.000 - 85.000 VNĐ",
    minPrice: 45000,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    description: "Món ăn quốc hồn quốc túy của Việt Nam với nước dùng ninh xương ống bò trong vắt ngọt thanh, bánh phở mềm mịn, thịt bò tái lăn đậm đà hòa quyện cùng gừng, hành hoa và hồi quế nướng.",
    season: "Quanh năm (đặc biệt tuyệt vời vào mùa thu đông)",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-1", "rest-5"]
  },
  {
    id: "food-2",
    name: "Bún Bò Huế",
    category: "dac-san",
    region: "Trung",
    province: "Thừa Thiên Huế",
    origin: "Cố đô Huế",
    priceRange: "40.000 - 70.000 VNĐ",
    minPrice: 40000,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    description: "Nét tinh hoa ẩm thực xứ Thần Kinh với vị cay nồng đặc trưng của ớt sa tế, hương thơm quyến rũ của sả và mắm ruốc, sợi bún to tròn ăn kèm bắp bò hoa, chả cua và tiết luộc mềm.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-3"]
  },
  {
    id: "food-3",
    name: "Cơm Tấm Sườn Bì Chả",
    category: "truyen-thong",
    region: "Nam",
    province: "TP. Hồ Chí Minh",
    origin: "Sài Gòn - Gia Định",
    priceRange: "50.000 - 95.000 VNĐ",
    minPrice: 50000,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    description: "Món ăn đường phố biểu tượng của người Sài Gòn từ hạt gạo tấm thơm dẻo, miếng sườn cốt lết nướng than hồng thơm nức mũi, bì heo trộn thính vàng óng, chả trứng bùi béo chan nước mắm tỏi ớt kẹo sệt.",
    season: "Quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-2"]
  },
  {
    id: "food-4",
    name: "Bánh Mì Hội An (Phượng / Madam Khánh)",
    category: "street-food",
    region: "Trung",
    province: "Quảng Nam",
    origin: "Phố cổ Hội An",
    priceRange: "30.000 - 45.000 VNĐ",
    minPrice: 30000,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    description: "Được mệnh danh là 'ổ bánh mì ngon nhất hành tinh' với vỏ bánh giòn rụm, đầy ắp pa-tê gan béo ngậy, thịt xá xíu rim đậm đà, bơ trứng tươi và các loại rau thơm Trà Quế nức tiếng.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-4"]
  },
  {
    id: "food-5",
    name: "Chả Cá Lã Vọng",
    category: "dac-san",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Gia đình họ Đoàn phố Hàng Sơn cuối thế kỷ 19",
    priceRange: "150.000 - 220.000 VNĐ",
    minPrice: 150000,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    description: "Món chọc giòn tao nhã làm từ cá lăng tươi ướp riềng mẻ nướng vàng trên than hoa, đảo trực tiếp trên chảo dầu sôi cùng thì là, hành hoa ngập lối, ăn kèm bún rối và mắm tôm đánh sủi bọt.",
    season: "Mùa đông và mùa xuân",
    rating: 4.7,
    recommendedRestaurantIds: ["rest-5"]
  },
  {
    id: "food-6",
    name: "Cà Phê Trứng Hà Nội",
    category: "do-uong",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Cà phê Giảng (năm 1946)",
    priceRange: "35.000 - 55.000 VNĐ",
    minPrice: 35000,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Thức uống sáng tạo kinh điển với lớp kem lòng đỏ trứng gà đánh bông mịn màng ngọt béo như kem zabaglione phủ lên lớp cà phê Robusta đen nguyên chất thơm lừng và đậm đà.",
    season: "Quanh năm (tuyệt nhất trong tiết trời se lạnh)",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-1"]
  },
  {
    id: "food-7",
    name: "Bánh Xèo Miền Tây",
    category: "truyen-thong",
    region: "Nam",
    province: "Cần Thơ",
    origin: "Đồng bằng sông Cửu Long",
    priceRange: "40.000 - 80.000 VNĐ",
    minPrice: 40000,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    description: "Chiếc bánh khổng lồ vàng ruộm viền giòn tan thơm nước cốt dừa, nhân tôm sông, thịt ba rọi và củ hủ dừa, cuộn cùng hơn 20 loại rau rừng sông nước và chấm nước mắm chua ngọt thanh tao.",
    season: "Mùa nước nổi (Tháng 8 - 11)",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-6"]
  }
];

// Dữ liệu Quán ăn tiêu biểu
export const INITIAL_RESTAURANTS = [
  {
    id: "rest-1",
    name: "Phở Bát Đàn & Cà phê Giảng",
    province: "Hà Nội",
    address: "49 Bát Đàn, Quận Hoàn Kiếm, Hà Nội",
    foodIds: ["food-1", "food-6"],
    priceRange: "50.000 - 90.000 VNĐ",
    rating: 4.8,
    reviewsCount: 1850,
    openTime: "06:00 - 10:00 & 18:00 - 20:30",
    phone: "024 3828 5678",
    lat: 21.0345,
    lng: 105.8471,
    distanceKm: 0.8,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    specialty: "Phở bò tái nạm gia truyền hơn 70 năm"
  },
  {
    id: "rest-2",
    name: "Cơm Tấm Ba Ghiền",
    province: "TP. Hồ Chí Minh",
    address: "84 Đặng Văn Ngữ, Phường 10, Quận Phú Nhuận, TP. HCM",
    foodIds: ["food-3"],
    priceRange: "75.000 - 130.000 VNĐ",
    rating: 4.7,
    reviewsCount: 2200,
    openTime: "07:00 - 21:00",
    phone: "028 3846 1073",
    lat: 10.7932,
    lng: 106.6698,
    distanceKm: 3.5,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    specialty: "Miếng sườn nướng siêu to khổng lồ đậm vị Sài Gòn"
  },
  {
    id: "rest-3",
    name: "Bún Bò Huế O Cương Chú Điệp",
    province: "Thừa Thiên Huế",
    address: "6 Trần Thúc Nhẫn, Vĩnh Ninh, TP. Huế",
    foodIds: ["food-2"],
    priceRange: "40.000 - 65.000 VNĐ",
    rating: 4.8,
    reviewsCount: 890,
    openTime: "06:30 - 11:00",
    phone: "090 512 3456",
    lat: 16.4589,
    lng: 107.5912,
    distanceKm: 1.2,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    specialty: "Nước dùng ruốc sả chuẩn vị Huế, thịt mềm ngọt"
  },
  {
    id: "rest-4",
    name: "Bánh Mì Phượng Hội An",
    province: "Quảng Nam",
    address: "2B Phan Chu Trinh, Cẩm Châu, Hội An",
    foodIds: ["food-4"],
    priceRange: "30.000 - 45.000 VNĐ",
    rating: 4.8,
    reviewsCount: 4500,
    openTime: "06:30 - 21:30",
    phone: "090 574 3773",
    lat: 15.8791,
    lng: 108.3345,
    distanceKm: 0.3,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    specialty: "Sốt bơ pa-tê độc quyền, thập cẩm xá xíu"
  },
  {
    id: "rest-5",
    name: "Chả Cá Thăng Long Hà Nội",
    province: "Hà Nội",
    address: "19-21-2D Đường Thành, Hoàn Kiếm, Hà Nội",
    foodIds: ["food-5"],
    priceRange: "160.000 - 200.000 VNĐ",
    rating: 4.7,
    reviewsCount: 1300,
    openTime: "10:30 - 21:30",
    phone: "024 3828 6007",
    lat: 21.0331,
    lng: 105.8459,
    distanceKm: 1.0,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    specialty: "Chả cá lăng nướng vàng rộm, không ngấy"
  },
  {
    id: "rest-6",
    name: "Bánh Xèo Mười Xiềm",
    province: "Cần Thơ",
    address: "Đường Trương Định, Ninh Kiều, Cần Thơ",
    foodIds: ["food-7"],
    priceRange: "50.000 - 90.000 VNĐ",
    rating: 4.6,
    reviewsCount: 750,
    openTime: "09:00 - 21:00",
    phone: "029 2382 1234",
    lat: 10.0371,
    lng: 105.7882,
    distanceKm: 2.1,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    specialty: "Bánh xèo củ hủ dừa nấm mối miền Tây trứ danh"
  }
];

// Dữ liệu Văn hóa & Di sản (Hiểu gì?)
export const INITIAL_CULTURE = [
  {
    id: "cult-1",
    title: "Lễ Hội Đền Hùng & Giỗ Tổ Hùng Vương",
    type: "le-hoi", // le-hoi, lang-nghe, nghe-thuat, phong-tuc, trang-phuc, tin-nguong, di-san, bao-tang
    province: "Phú Thọ",
    region: "Bắc",
    timeOfYear: "Mùng 10 tháng 3 Âm lịch hằng năm",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
    description: "Quốc giỗ thiêng liêng tưởng nhớ công lao dựng nước của các Vua Hùng, quy tụ hàng triệu đồng bào cả nước trong nghi lễ rước kiệu, dâng bánh chưng bánh giầy và hát Xoan.",
    highlights: ["Nghi lễ dâng hương tưởng niệm trên núi Nghĩa Lĩnh", "Hội thi gói bánh chưng, giã bánh giầy", "Trình diễn Di sản Hát Xoan Phú Thọ", "Lễ rước kiệu truyền thống của các xã vùng ven"],
    location: "Khu Di tích Lịch sử Đền Hùng, Việt Trì, Phú Thọ",
    lat: 21.3654,
    lng: 105.3248
  },
  {
    id: "cult-2",
    title: "Làng Gốm Cổ Bát Tràng",
    type: "lang-nghe",
    province: "Hà Nội",
    region: "Bắc",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
    description: "Làng nghề gốm sứ hơn 700 năm tuổi ven bờ sông Hồng, nơi lưu giữ tinh hoa vuốt gốm thủ công, men lam, men rạn độc bản và Bảo tàng Gốm Bát Tràng kiến trúc xoáy ốc độc đáo.",
    highlights: ["Tự tay chuốt gốm và nung tác phẩm lưu niệm", "Check-in Bảo tàng Gốm Bát Tràng kiến trúc ấn tượng", "Khám phá chợ gốm cổ với hàng ngàn chế tác tinh xảo", "Thưởng thức món canh măng mực truyền thống làng Bát Tràng"],
    location: "Xã Bát Tràng, Huyện Gia Lâm, Hà Nội",
    lat: 20.9782,
    lng: 105.9126
  },
  {
    id: "cult-3",
    title: "Nhã Nhạc Cung Đình Huế",
    type: "nghe-thuat",
    province: "Thừa Thiên Huế",
    region: "Trung",
    timeOfYear: "Biểu diễn định kỳ hằng đêm",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80",
    description: "Di sản văn hóa phi vật thể đầu tiên của Việt Nam được UNESCO ghi danh, là dòng âm nhạc bác học biểu đạt sự uy nghi, thịnh vượng của vương triều phong kiến qua nhạc cụ cổ truyền.",
    highlights: ["Thưởng thức tại Nhà hát Duyệt Thị Đường Đại Nội", "Dàn nhạc tam âm, ngũ âm cổ truyền kỳ ảo", "Trang phục cung đình lộng lẫy được phục chế tỉ mỉ", "Kết hợp múa Lục cúng hoa đăng tráng lệ"],
    location: "Đại Nội Huế, TP. Huế",
    lat: 16.4699,
    lng: 107.5779
  },
  {
    id: "cult-4",
    title: "Làng Hương Trầm Thủy Xuân",
    type: "lang-nghe",
    province: "Thừa Thiên Huế",
    region: "Trung",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=1000&q=80",
    description: "Làng hương trầm cổ xứ Huế rực rỡ sắc màu như những đóa hoa khổng lồ tỏa ngát hương thơm thảo mộc tự nhiên, trở thành điểm dừng chân check-in cổ phục tuyệt đẹp.",
    highlights: ["Chụp ảnh cùng hàng ngàn bó chông hương rực rỡ", "Thử nghiệm nghệ thuật se hương thủ công", "Mua quà trầm hương nguyên chất thượng hạng", "Thuê cổ phục Nhật Bình, Áo Tấc chụp ảnh kỷ niệm"],
    location: "Đường Huyền Trân Công Chúa, Thủy Xuân, TP. Huế",
    lat: 16.4385,
    lng: 107.5682
  },
  {
    id: "cult-5",
    title: "Nghệ Thuật Đờn Ca Tài Tử Nam Bộ",
    type: "nghe-thuat",
    province: "Cần Thơ",
    region: "Nam",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
    description: "Loại hình nghệ thuật đàn và ca mang đậm tính dân dã, phản ánh tâm hồn khoáng đạt, nghĩa tình của người dân phương Nam trên sông nước hữu tình.",
    highlights: ["Thưởng thức giao lưu đờn ca tài tử tại cồn Sơn Cần Thơ", "Âm hưởng đàn kìm, đàn tranh, đàn bầu hòa quyện", "Trải nghiệm cùng trái cây miệt vườn và trà nóng", "Tìm hiểu xuất xứ 20 bản tổ cổ nhạc Nam Bộ"],
    location: "Cồn Sơn & Bến Ninh Kiều, Cần Thơ",
    lat: 10.0543,
    lng: 105.7725
  },
  {
    id: "cult-6",
    title: "Áo Dài Truyền Thống & Việt Phục",
    type: "trang-phuc",
    province: "Hà Nội",
    region: "Toàn quốc",
    timeOfYear: "Quanh năm (đặc biệt vào dịp Tết & Lễ hội)",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80",
    description: "Trang phục dân tộc tôn vinh vẻ đẹp kín đáo, thanh thoát và duyên dáng của người phụ nữ Việt Nam, cùng trào lưu phục dựng cổ phục triều Nguyễn (Áo Tấc, Nhật Bình, Giao Lĩnh).",
    highlights: ["Tìm hiểu sự tiến hóa của Áo dài qua các thời kỳ", "Trải nghiệm chụp ảnh Việt Phục tại Hoàng Thành Thăng Long", "Ghé thăm làng lụa Vạn Phúc - cái nôi tơ lụa thủ công", "Tôn vinh văn hóa bản sắc trên các sàn diễn quốc tế"],
    location: "Bảo tàng Phụ nữ Việt Nam & Làng lụa Vạn Phúc, Hà Nội",
    lat: 21.0252,
    lng: 105.8519
  }
];

// Dữ liệu Bài viết Blog (Chia sẻ trải nghiệm)
export const INITIAL_POSTS = [
  {
    id: "post-1",
    title: "Kinh nghiệm du lịch Sa Pa 3 ngày 2 đêm: Săn mây và chinh phục Fansipan",
    excerpt: "Lịch trình chi tiết từ cách di chuyển bằng tàu hỏa, lựa chọn homestay bản Tả Van đến trải nghiệm tàu hỏa leo núi Mường Hoa tuyệt đẹp.",
    content: "Sa Pa luôn quyến rũ du khách bằng vẻ đẹp hoang sơ của ruộng bậc thang và mây mù giăng lối...",
    category: "Cẩm nang du lịch",
    authorName: "Kỳ Duyên",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    date: "25/08/2026",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
    likes: 124,
    commentsCount: 18
  },
  {
    id: "post-2",
    title: "Bản đồ 10 món ăn đường phố Sài Gòn nhất định phải thử một lần trong đời",
    excerpt: "Từ hẻm 200 Xóm Chiếu đến chợ hoa Hồ Thị Kỷ: Hướng dẫn ăn sập Sài Gòn với chi phí dưới 200.000 VNĐ.",
    content: "Sài Gòn là thiên đường ẩm thực đường phố không ngủ với hàng trăm món ngon hấp dẫn...",
    category: "Ẩm thực phố phường",
    authorName: "Hoàng Nam",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    date: "18/08/2026",
    readTime: "7 phút đọc",
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    likes: 215,
    commentsCount: 32
  },
  {
    id: "post-3",
    title: "Hành trình tìm lại ký ức Cố đô qua những làng nghề trăm tuổi xứ Huế",
    excerpt: "Dành một ngày lang thang qua làng nón Tây Hồ, làng hương Thủy Xuân và ngắm hoàng hôn chùa Thiên Mụ.",
    content: "Huế không chỉ có Đại Nội nguy nga mà còn ẩn chứa hồn quê qua từng thế hệ nghệ nhân giữ lửa...",
    category: "Văn hóa & Di sản",
    authorName: "Minh Anh",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    date: "10/08/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=800&q=80",
    likes: 168,
    commentsCount: 14
  }
];

// Khởi tạo LocalStorage với dữ liệu ban đầu nếu chưa có
function initStorage() {
  if (!localStorage.getItem("vn_destinations")) {
    localStorage.setItem("vn_destinations", JSON.stringify(INITIAL_DESTINATIONS));
  }
  if (!localStorage.getItem("vn_foods")) {
    localStorage.setItem("vn_foods", JSON.stringify(INITIAL_FOODS));
  }
  if (!localStorage.getItem("vn_restaurants")) {
    localStorage.setItem("vn_restaurants", JSON.stringify(INITIAL_RESTAURANTS));
  }
  if (!localStorage.getItem("vn_culture")) {
    localStorage.setItem("vn_culture", JSON.stringify(INITIAL_CULTURE));
  }
  if (!localStorage.getItem("vn_posts")) {
    localStorage.setItem("vn_posts", JSON.stringify(INITIAL_POSTS));
  }
  if (!localStorage.getItem("vn_reviews")) {
    localStorage.setItem("vn_reviews", JSON.stringify([
      {
        id: "rev-1",
        targetType: "destination",
        targetId: "dest-1",
        userId: "demo-user",
        userName: "Nguyễn Văn Kiên",
        userAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        content: "Vịnh Hạ Long quá đỗi hùng vĩ! Chèo thuyền kayak qua hang Luồn lúc sáng sớm thật sự là một trong những khoảnh khắc đáng nhớ nhất.",
        createdAt: "2026-08-15"
      },
      {
        id: "rev-2",
        targetType: "food",
        targetId: "food-1",
        userId: "demo-user-2",
        userName: "Thanh Trúc",
        userAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        content: "Phở Bát Đàn nước dùng thơm lừng hương gừng nướng, thịt bò mềm ngọt tự nhiên, ăn kèm quẩy giòn không thể chê vào đâu được!",
        createdAt: "2026-08-20"
      }
    ]));
  }
  if (!localStorage.getItem("vn_favorites")) {
    localStorage.setItem("vn_favorites", JSON.stringify([]));
  }
  if (!localStorage.getItem("vn_itineraries")) {
    localStorage.setItem("vn_itineraries", JSON.stringify([
      {
        id: "itin-1",
        title: "Khám phá Trọn Vẹn Di Sản Miền Trung 3N2Đ",
        destination: "Huế - Đà Nẵng - Hội An",
        daysCount: 3,
        estimatedCost: 3500000,
        authorName: "Admin AI",
        days: [
          {
            day: 1,
            title: "Dấu ấn Hoàng cung & Ẩm thực Cố đô Huế",
            items: [
              { type: "destination", id: "dest-4", name: "Đại Nội Huế", time: "08:00 - 11:30", cost: 200000 },
              { type: "food", id: "food-2", name: "Bún Bò Huế O Cương", time: "12:00 - 13:00", cost: 50000 },
              { type: "culture", id: "cult-4", name: "Làng Hương Trầm Thủy Xuân", time: "14:30 - 16:30", cost: 0 },
              { type: "culture", id: "cult-3", name: "Nhã Nhạc Cung Đình trên sông Hương", time: "19:00 - 20:30", cost: 150000 }
            ]
          },
          {
            day: 2,
            title: "Chinh phục Bà Nà Hills & Thành phố Đáng Sống Đà Nẵng",
            items: [
              { type: "destination", id: "dest-6", name: "Bà Nà Hills & Cầu Vàng", time: "08:30 - 15:30", cost: 900000 },
              { type: "destination", id: "dest-2", name: "Di chuyển đến Phố Cổ Hội An", time: "17:00 - 18:30", cost: 150000 }
            ]
          },
          {
            day: 3,
            title: "Hoài niệm Phố Cổ Hội An & Ẩm thực sông Hoài",
            items: [
              { type: "destination", id: "dest-2", name: "Dạo chơi Phố Cổ & Chùa Cầu", time: "08:30 - 11:00", cost: 120000 },
              { type: "food", id: "food-4", name: "Bánh Mì Phượng Hội An", time: "11:30 - 12:30", cost: 35000 }
            ]
          }
        ]
      }
    ]));
  }
}

// Khởi chạy lưu trữ ban đầu
initStorage();

/**
 * Lấy danh sách tài liệu từ Collection (Hỗ trợ Firestore & Fallback)
 */
export async function getCollectionData(collectionName) {
  if (!isPlaceholderConfig && db) {
    try {
      const fetchPromise = getDocs(collection(db, collectionName));
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Firestore fetch timeout")), 1800)
      );
      const snap = await Promise.race([fetchPromise, timeoutPromise]);
      if (snap && !snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }
    } catch (err) {
      console.warn(`Firestore read on ${collectionName} failed or timed out, using local data:`, err.message);
    }
  }

  // Fallback từ LocalStorage hoặc initial data
  const key = `vn_${collectionName}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn(`Error reading localStorage for ${key}:`, e);
  }

  // Nếu localStorage hoàn toàn chưa có key này, khởi tạo từ bộ dữ liệu mẫu mặc định
  const defaultMap = {
    destinations: INITIAL_DESTINATIONS,
    foods: INITIAL_FOODS,
    restaurants: INITIAL_RESTAURANTS,
    culture: INITIAL_CULTURE,
    posts: INITIAL_POSTS
  };

  const defaultItems = defaultMap[collectionName] || [];
  if (defaultItems.length > 0) {
    try {
      localStorage.setItem(key, JSON.stringify(defaultItems));
    } catch (_) {}
  }
  return defaultItems;
}

/**
 * Lấy một mục theo ID
 */
export async function getItemById(collectionName, id) {
  const list = await getCollectionData(collectionName);
  return list.find(item => item.id === id) || null;
}

/**
 * Thêm một mục vào Collection
 */
export async function addCollectionItem(collectionName, itemData) {
  const newItem = {
    ...itemData,
    id: itemData.id || `custom-${Date.now()}`,
    createdAt: new Date().toISOString()
  };

  if (!isPlaceholderConfig && db) {
    try {
      const docRef = await addDoc(collection(db, collectionName), newItem);
      newItem.id = docRef.id;
    } catch (err) {
      console.warn("Firestore add error, falling back:", err.message);
    }
  }

  // Cập nhật LocalStorage
  const key = `vn_${collectionName}`;
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  list.unshift(newItem);
  localStorage.setItem(key, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("vietnam_data_changed", { detail: { collectionName, action: "add", item: newItem } }));
  return newItem;
}

/**
 * Cập nhật một mục trong Collection
 */
export async function updateCollectionItem(collectionName, id, updateData) {
  if (!isPlaceholderConfig && db) {
    try {
      await updateDoc(doc(db, collectionName, id), updateData);
    } catch (err) {
      console.warn("Firestore update error, falling back:", err.message);
    }
  }

  const key = `vn_${collectionName}`;
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  const index = list.findIndex(i => i.id === id);
  if (index !== -1) {
    list[index] = { ...list[index], ...updateData };
    localStorage.setItem(key, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent("vietnam_data_changed", { detail: { collectionName, action: "update", item: list[index] } }));
    return list[index];
  }
  return null;
}

/**
 * Xóa một mục khỏi Collection
 */
export async function deleteCollectionItem(collectionName, id) {
  if (!isPlaceholderConfig && db) {
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (err) {
      console.warn("Firestore delete error, falling back:", err.message);
    }
  }

  const key = `vn_${collectionName}`;
  let list = JSON.parse(localStorage.getItem(key) || "[]");
  list = list.filter(i => i.id !== id);
  localStorage.setItem(key, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("vietnam_data_changed", { detail: { collectionName, action: "delete", id } }));
  return true;
}

/**
 * Quản lý Yêu thích (Favorites)
 */
export async function toggleFavorite(itemType, itemId, itemTitle) {
  const favorites = JSON.parse(localStorage.getItem("vn_favorites") || "[]");
  const existsIndex = favorites.findIndex(f => f.itemType === itemType && f.itemId === itemId);
  let isSaved = false;

  if (existsIndex !== -1) {
    favorites.splice(existsIndex, 1);
    isSaved = false;
  } else {
    favorites.unshift({
      id: `fav-${Date.now()}`,
      itemType,
      itemId,
      itemTitle: itemTitle || "",
      addedAt: new Date().toLocaleDateString("vi-VN")
    });
    isSaved = true;
  }

  localStorage.setItem("vn_favorites", JSON.stringify(favorites));

  // Nếu đã kết nối Firestore, đồng bộ favorites
  if (!isPlaceholderConfig && db) {
    try {
      const favRef = doc(db, "favorites", `${itemType}_${itemId}`);
      if (isSaved) {
        await setDoc(favRef, { itemType, itemId, itemTitle, addedAt: new Date().toISOString() });
      } else {
        await deleteDoc(favRef);
      }
    } catch (err) {
      console.warn("Firestore favorite sync error:", err.message);
    }
  }

  return isSaved;
}

export function isItemFavorited(itemType, itemId) {
  const favorites = JSON.parse(localStorage.getItem("vn_favorites") || "[]");
  return favorites.some(f => f.itemType === itemType && f.itemId === itemId);
}

export function getFavorites() {
  const favorites = JSON.parse(localStorage.getItem("vn_favorites") || "[]");
  return favorites.map(f => ({
    id: f.itemId || f.id,
    type: f.itemType || f.type || "destination",
    title: f.itemTitle || f.title || "Địa điểm khám phá",
    addedAt: f.addedAt
  }));
}

