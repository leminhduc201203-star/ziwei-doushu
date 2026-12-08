/**
 * Từ điển hiển thị Hán → Việt (âm Hán-Việt quen dùng trong Tử Vi Việt Nam).
 *
 * Chỉ dùng ở tầng hiển thị: dữ liệu lá số bên trong vẫn giữ khoá chữ Hán
 * (thuật toán an sao, Tứ Hóa, cách cục đều so khớp theo chữ Hán), nên tuyệt đối
 * không đổi dữ liệu gốc, chỉ bọc chuỗi bằng `vi()` khi đưa ra màn hình.
 */

/** Thuật ngữ → tiếng Việt. Ghép theo cụm dài nhất trước. */
export const VI_TERMS: Record<string, string> = {
  // ── 14 chính tinh ──
  紫微: 'Tử Vi', 天机: 'Thiên Cơ', 太阳: 'Thái Dương', 武曲: 'Vũ Khúc', 天同: 'Thiên Đồng',
  廉贞: 'Liêm Trinh', 天府: 'Thiên Phủ', 太阴: 'Thái Âm', 贪狼: 'Tham Lang', 巨门: 'Cự Môn',
  天相: 'Thiên Tướng', 天梁: 'Thiên Lương', 七杀: 'Thất Sát', 破军: 'Phá Quân',

  // ── Phụ tinh, cát tinh, sát tinh ──
  左辅: 'Tả Phù', 右弼: 'Hữu Bật', 文昌: 'Văn Xương', 文曲: 'Văn Khúc',
  天魁: 'Thiên Khôi', 天钺: 'Thiên Việt', 禄存: 'Lộc Tồn', 天马: 'Thiên Mã',
  擎羊: 'Kình Dương', 陀罗: 'Đà La', 火星: 'Hỏa Tinh', 铃星: 'Linh Tinh',
  地空: 'Địa Không', 地劫: 'Địa Kiếp',

  // ── Tạp diệu ──
  红鸾: 'Hồng Loan', 天喜: 'Thiên Hỷ', 天姚: 'Thiên Diêu', 天刑: 'Thiên Hình',
  咸池: 'Hàm Trì', 台辅: 'Thai Phụ', 封诰: 'Phong Cáo', 三台: 'Tam Thai', 八座: 'Bát Tọa',
  恩光: 'Ân Quang', 天贵: 'Thiên Quý', 龙池: 'Long Trì', 凤阁: 'Phượng Các',
  天才: 'Thiên Tài', 天寿: 'Thiên Thọ', 天官: 'Thiên Quan', 天福: 'Thiên Phúc',
  天哭: 'Thiên Khốc', 天虚: 'Thiên Hư', 天月: 'Thiên Nguyệt', 阴煞: 'Âm Sát',
  解神: 'Giải Thần', 天巫: 'Thiên Vu', 华盖: 'Hoa Cái', 孤辰: 'Cô Thần', 寡宿: 'Quả Tú',
  蜚廉: 'Phi Liêm', 破碎: 'Phá Toái', 天空: 'Thiên Không', 截路: 'Triệt Lộ', 副截: 'Phó Triệt', 副旬: 'Phó Tuần',
  空亡: 'Không Vong', 旬空: 'Tuần Không', 截空: 'Triệt Không', 旬中: 'Tuần Trung',
  天伤: 'Thiên Thương', 天使: 'Thiên Sứ', 天德: 'Thiên Đức', 月德: 'Nguyệt Đức',
  年解: 'Niên Giải', 天厨: 'Thiên Trù', 劫杀: 'Kiếp Sát', 龙德: 'Long Đức',

  // ── Bác Sĩ, Tướng Tiền, Tuế Tiền thập nhị thần ──
  博士: 'Bác Sĩ', 力士: 'Lực Sĩ', 青龙: 'Thanh Long', 小耗: 'Tiểu Hao', 将军: 'Tướng Quân',
  奏书: 'Tấu Thư', 飞廉: 'Phi Liêm', 喜神: 'Hỷ Thần', 病符: 'Bệnh Phù', 大耗: 'Đại Hao',
  伏兵: 'Phục Binh', 官府: 'Quan Phủ',
  将星: 'Tướng Tinh', 攀鞍: 'Phan An', 岁驿: 'Tuế Dịch', 息神: 'Tức Thần', 劫煞: 'Kiếp Sát',
  灾煞: 'Tai Sát', 天煞: 'Thiên Sát', 指背: 'Chỉ Bối', 月煞: 'Nguyệt Sát', 亡神: 'Vong Thần',
  岁建: 'Tuế Kiến', 晦气: 'Hối Khí', 丧门: 'Tang Môn', 贯索: 'Quán Sách', 官符: 'Quan Phù',
  岁破: 'Tuế Phá', 白虎: 'Bạch Hổ', 吊客: 'Điếu Khách',

  // ── 12 cung ──
  命宫: 'Mệnh', 兄弟宫: 'Huynh Đệ', 夫妻宫: 'Phu Thê', 子女宫: 'Tử Tức', 财帛宫: 'Tài Bạch',
  疾厄宫: 'Tật Ách', 迁移宫: 'Thiên Di', 交友宫: 'Nô Bộc', 仆役宫: 'Nô Bộc', 奴仆宫: 'Nô Bộc',
  官禄宫: 'Quan Lộc', 田宅宫: 'Điền Trạch', 福德宫: 'Phúc Đức', 父母宫: 'Phụ Mẫu',
  身宫: 'Thân',
  兄弟: 'Huynh Đệ', 夫妻: 'Phu Thê', 子女: 'Tử Tức', 财帛: 'Tài Bạch', 疾厄: 'Tật Ách',
  迁移: 'Thiên Di', 交友: 'Nô Bộc', 仆役: 'Nô Bộc', 官禄: 'Quan Lộc', 田宅: 'Điền Trạch',
  福德: 'Phúc Đức', 父母: 'Phụ Mẫu',

  // ── Tứ Hóa ──
  化禄: 'Hóa Lộc', 化权: 'Hóa Quyền', 化科: 'Hóa Khoa', 化忌: 'Hóa Kỵ',

  // ── Ngũ hành cục ──
  水二局: 'Thủy Nhị Cục', 木三局: 'Mộc Tam Cục', 金四局: 'Kim Tứ Cục',
  土五局: 'Thổ Ngũ Cục', 火六局: 'Hỏa Lục Cục',

  // ── Âm dương nam nữ ──
  阳男: 'Dương Nam', 阴男: 'Âm Nam', 阳女: 'Dương Nữ', 阴女: 'Âm Nữ',

  // ── Thời gian, vận hạn ──
  大限: 'Đại Hạn', 流年: 'Lưu Niên', 小限: 'Tiểu Hạn', 本命: 'Bản Mệnh', 命盘: 'Lá số',
  空宫: 'Vô chính diệu', 三方四正: 'Tam phương tứ chính', 对宫: 'Đối cung',
  命主: 'Mệnh Chủ', 身主: 'Thân Chủ', 五行局: 'Ngũ hành cục', 自化: 'Tự hóa',
};

/** Thiên can, địa chi, ngũ hành, độ sáng, chữ Tứ Hóa đơn: chỉ dịch khi đứng một mình. */
export const VI_SINGLE: Record<string, string> = {
  甲: 'Giáp', 乙: 'Ất', 丙: 'Bính', 丁: 'Đinh', 戊: 'Mậu', 己: 'Kỷ', 庚: 'Canh', 辛: 'Tân', 壬: 'Nhâm', 癸: 'Quý',
  子: 'Tý', 丑: 'Sửu', 寅: 'Dần', 卯: 'Mão', 辰: 'Thìn', 巳: 'Tỵ', 午: 'Ngọ', 未: 'Mùi', 申: 'Thân', 酉: 'Dậu', 戌: 'Tuất', 亥: 'Hợi',
  金: 'Kim', 木: 'Mộc', 水: 'Thủy', 火: 'Hỏa', 土: 'Thổ',
  禄: 'Lộc', 权: 'Quyền', 科: 'Khoa', 忌: 'Kỵ',
  庙: 'Miếu', 旺: 'Vượng', 得: 'Đắc', 利: 'Lợi', 平: 'Bình', 不: 'Bất', 闲: 'Nhàn', 陷: 'Hãm', 地: 'Địa',
  命: 'Mệnh', 身: 'Thân', 限: 'Hạn', 年: 'Năm',
};

export const STEMS_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const BRANCHES_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

const TERM_KEYS = Object.keys(VI_TERMS).sort((a, b) => b.length - a.length);
const TERM_RE = new RegExp(TERM_KEYS.join('|'), 'g');

/**
 * Dịch một chuỗi hiển thị: chuỗi trùng khớp nguyên vẹn một thuật ngữ thì trả bản dịch;
 * chuỗi một chữ (can, chi, độ sáng, Tứ Hóa) tra bảng chữ đơn; còn lại thay từng thuật ngữ
 * bên trong chuỗi (cụm dài trước). Chữ không có trong từ điển giữ nguyên.
 */
export function vi(s: string | undefined | null): string {
  if (!s) return '';
  if (VI_TERMS[s]) return VI_TERMS[s];
  if (VI_SINGLE[s]) return VI_SINGLE[s];
  // Can chi hai chữ, ví dụ 甲子 → Giáp Tý
  if (s.length === 2 && STEM_SET.has(s[0]) && BRANCH_SET.has(s[1])) {
    return `${VI_SINGLE[s[0]]} ${VI_SINGLE[s[1]]}`;
  }
  return s.replace(TERM_RE, m => ` ${VI_TERMS[m]} `).replace(/\s{2,}/g, ' ').trim();
}

const STEM_SET = new Set(['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']);
const BRANCH_SET = new Set(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']);

/** Can chi (theo chỉ số) → "Giáp Tý". */
export function ganzhiVi(stem: number, branch: number): string {
  return `${STEMS_VI[stem]} ${BRANCHES_VI[branch]}`;
}

/** Tên cung đầy đủ để hiển thị, ví dụ 命宫 → "Mệnh", 夫妻宫 → "Phu Thê". */
export function palaceVi(name: string): string {
  return VI_TERMS[name] ?? vi(name);
}
