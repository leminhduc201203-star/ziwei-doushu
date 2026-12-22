export interface CityInfo {
  name: string;
  longitude: number; // degrees East
}

export interface ProvinceInfo {
  name: string;
  cities: CityInfo[];
  /** Giờ chuẩn của đồng hồ tại nơi này (phút, Đông dương). Không có = UTC+8, mặc định của bộ máy lập lá số. */
  utcOffsetMinutes?: number;
}

// ─── Việt Nam (34 tỉnh/thành theo sắp xếp 2025; mỗi tỉnh liệt kê cả tỉnh cũ đã sáp nhập) ───
// Giờ đồng hồ ở Việt Nam là UTC+7, nên kinh tuyến chuẩn là 105°E (utcOffsetMinutes = 420).
const VN = 420;
export const PROVINCES: ProvinceInfo[] = [
  { name: 'Hà Nội', utcOffsetMinutes: VN, cities: [{ name: 'Hà Nội', longitude: 105.85 }, { name: 'Sơn Tây', longitude: 105.50 }] },
  { name: 'TP. Hồ Chí Minh', utcOffsetMinutes: VN, cities: [{ name: 'TP. Hồ Chí Minh', longitude: 106.70 }, { name: 'Bình Dương (Thủ Dầu Một)', longitude: 106.65 }, { name: 'Bà Rịa – Vũng Tàu', longitude: 107.08 }] },
  { name: 'Hải Phòng', utcOffsetMinutes: VN, cities: [{ name: 'Hải Phòng', longitude: 106.68 }, { name: 'Hải Dương', longitude: 106.33 }] },
  { name: 'Đà Nẵng', utcOffsetMinutes: VN, cities: [{ name: 'Đà Nẵng', longitude: 108.21 }, { name: 'Quảng Nam (Tam Kỳ)', longitude: 108.47 }, { name: 'Hội An', longitude: 108.33 }] },
  { name: 'Cần Thơ', utcOffsetMinutes: VN, cities: [{ name: 'Cần Thơ', longitude: 105.78 }, { name: 'Sóc Trăng', longitude: 105.97 }, { name: 'Hậu Giang (Vị Thanh)', longitude: 105.47 }] },
  { name: 'Huế', utcOffsetMinutes: VN, cities: [{ name: 'Huế', longitude: 107.59 }] },
  { name: 'An Giang', utcOffsetMinutes: VN, cities: [{ name: 'Long Xuyên', longitude: 105.44 }, { name: 'Châu Đốc', longitude: 105.12 }, { name: 'Kiên Giang (Rạch Giá)', longitude: 105.08 }, { name: 'Phú Quốc', longitude: 103.97 }] },
  { name: 'Bắc Ninh', utcOffsetMinutes: VN, cities: [{ name: 'Bắc Ninh', longitude: 106.06 }, { name: 'Bắc Giang', longitude: 106.19 }] },
  { name: 'Cà Mau', utcOffsetMinutes: VN, cities: [{ name: 'Cà Mau', longitude: 105.15 }, { name: 'Bạc Liêu', longitude: 105.72 }] },
  { name: 'Cao Bằng', utcOffsetMinutes: VN, cities: [{ name: 'Cao Bằng', longitude: 106.26 }] },
  { name: 'Đắk Lắk', utcOffsetMinutes: VN, cities: [{ name: 'Buôn Ma Thuột', longitude: 108.04 }, { name: 'Phú Yên (Tuy Hòa)', longitude: 109.32 }] },
  { name: 'Điện Biên', utcOffsetMinutes: VN, cities: [{ name: 'Điện Biên Phủ', longitude: 103.02 }] },
  { name: 'Đồng Nai', utcOffsetMinutes: VN, cities: [{ name: 'Biên Hòa', longitude: 106.82 }, { name: 'Bình Phước (Đồng Xoài)', longitude: 106.90 }] },
  { name: 'Đồng Tháp', utcOffsetMinutes: VN, cities: [{ name: 'Cao Lãnh', longitude: 105.63 }, { name: 'Tiền Giang (Mỹ Tho)', longitude: 106.36 }] },
  { name: 'Gia Lai', utcOffsetMinutes: VN, cities: [{ name: 'Pleiku', longitude: 108.00 }, { name: 'Bình Định (Quy Nhơn)', longitude: 109.22 }] },
  { name: 'Hà Tĩnh', utcOffsetMinutes: VN, cities: [{ name: 'Hà Tĩnh', longitude: 105.90 }] },
  { name: 'Hưng Yên', utcOffsetMinutes: VN, cities: [{ name: 'Hưng Yên', longitude: 106.05 }, { name: 'Thái Bình', longitude: 106.34 }] },
  { name: 'Khánh Hòa', utcOffsetMinutes: VN, cities: [{ name: 'Nha Trang', longitude: 109.19 }, { name: 'Ninh Thuận (Phan Rang)', longitude: 108.99 }] },
  { name: 'Lai Châu', utcOffsetMinutes: VN, cities: [{ name: 'Lai Châu', longitude: 103.46 }] },
  { name: 'Lâm Đồng', utcOffsetMinutes: VN, cities: [{ name: 'Đà Lạt', longitude: 108.44 }, { name: 'Đắk Nông (Gia Nghĩa)', longitude: 107.69 }, { name: 'Bình Thuận (Phan Thiết)', longitude: 108.10 }] },
  { name: 'Lạng Sơn', utcOffsetMinutes: VN, cities: [{ name: 'Lạng Sơn', longitude: 106.76 }] },
  { name: 'Lào Cai', utcOffsetMinutes: VN, cities: [{ name: 'Lào Cai', longitude: 103.97 }, { name: 'Yên Bái', longitude: 104.87 }] },
  { name: 'Nghệ An', utcOffsetMinutes: VN, cities: [{ name: 'Vinh', longitude: 105.69 }] },
  { name: 'Ninh Bình', utcOffsetMinutes: VN, cities: [{ name: 'Ninh Bình', longitude: 105.97 }, { name: 'Hà Nam (Phủ Lý)', longitude: 105.91 }, { name: 'Nam Định', longitude: 106.17 }] },
  { name: 'Phú Thọ', utcOffsetMinutes: VN, cities: [{ name: 'Việt Trì', longitude: 105.40 }, { name: 'Vĩnh Phúc (Vĩnh Yên)', longitude: 105.60 }, { name: 'Hòa Bình', longitude: 105.34 }] },
  { name: 'Quảng Ngãi', utcOffsetMinutes: VN, cities: [{ name: 'Quảng Ngãi', longitude: 108.80 }, { name: 'Kon Tum', longitude: 108.00 }] },
  { name: 'Quảng Ninh', utcOffsetMinutes: VN, cities: [{ name: 'Hạ Long', longitude: 107.08 }, { name: 'Móng Cái', longitude: 107.97 }] },
  { name: 'Quảng Trị', utcOffsetMinutes: VN, cities: [{ name: 'Đông Hà', longitude: 107.10 }, { name: 'Quảng Bình (Đồng Hới)', longitude: 106.60 }] },
  { name: 'Sơn La', utcOffsetMinutes: VN, cities: [{ name: 'Sơn La', longitude: 103.91 }] },
  { name: 'Tây Ninh', utcOffsetMinutes: VN, cities: [{ name: 'Tây Ninh', longitude: 106.10 }, { name: 'Long An (Tân An)', longitude: 106.41 }] },
  { name: 'Thái Nguyên', utcOffsetMinutes: VN, cities: [{ name: 'Thái Nguyên', longitude: 105.84 }, { name: 'Bắc Kạn', longitude: 105.83 }] },
  { name: 'Thanh Hóa', utcOffsetMinutes: VN, cities: [{ name: 'Thanh Hóa', longitude: 105.78 }] },
  { name: 'Tuyên Quang', utcOffsetMinutes: VN, cities: [{ name: 'Tuyên Quang', longitude: 105.21 }, { name: 'Hà Giang', longitude: 104.98 }] },
  { name: 'Vĩnh Long', utcOffsetMinutes: VN, cities: [{ name: 'Vĩnh Long', longitude: 105.97 }, { name: 'Bến Tre', longitude: 106.38 }, { name: 'Trà Vinh', longitude: 106.34 }] },
];

/** Giờ chuẩn (phút so với UTC) của tỉnh/thành. Tên không có trong bảng (liên kết cũ) trả về undefined = UTC+8. */
export function provinceUtcOffset(province: string): number | undefined {
  return PROVINCES.find(p => p.name === province)?.utcOffsetMinutes;
}
