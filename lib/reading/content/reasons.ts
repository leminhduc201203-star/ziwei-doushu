/** Bản chất của từng chính tinh, để giải thích vì sao ra điểm tốt và điểm chưa tốt: [mặt mạnh, mặt trái]. */
export const STAR_NATURE: Record<string, [strong: string, weak: string]> = {
  紫微: ['sao đứng đầu, chủ về uy tín và tài lãnh đạo', 'tự trọng quá cao, thích làm chủ, khó nghe người khác'],
  天机: ['sao mưu trí, chủ về nhanh nhạy và giỏi tính toán', 'nghĩ nhiều, hay thay đổi, khó yên một chỗ'],
  太阳: ['sao mặt trời, chủ về nhiệt tình, rộng rãi và danh tiếng', 'cho đi quá nhiều, nóng vội, trọng thể diện'],
  武曲: ['sao tiền bạc, chủ về thực tế, cương quyết và chịu khó', 'cứng rắn, khô khan, ít mềm mỏng'],
  天同: ['sao phúc, chủ về hiền hòa và dễ được quý mến', 'thích an nhàn, ngại khó, thiếu quyết tâm'],
  廉贞: ['sao kỷ luật, chủ về sắc sảo và có nguyên tắc', 'cảm xúc mạnh, dễ căng và khó bỏ qua'],
  天府: ['sao kho của, chủ về vững vàng và biết giữ gìn', 'cầu an, giữ khư khư, ngại đổi mới'],
  太阴: ['sao mặt trăng, chủ về tinh tế, giàu tình cảm và tích lũy', 'nhạy cảm, hay giữ trong lòng, dễ buồn'],
  贪狼: ['sao ham muốn, chủ về đa tài và khéo giao tiếp', 'ham nhiều thứ, dễ sa đà và thiếu tập trung'],
  巨门: ['sao ăn nói, chủ về lý lẽ và khả năng phân tích', 'đa nghi, hay tranh cãi, dễ vướng thị phi'],
  天相: ['sao phò tá, chủ về chu đáo và công bằng', 'cả nể, thiếu quyết đoán, dựa vào người khác'],
  天梁: ['sao che chở, chủ về chín chắn và hay giúp người', 'bảo thủ, hay dạy bảo, ôm việc của người khác'],
  七杀: ['sao xông trận, chủ về gan dạ và độc lập', 'quyết liệt, nóng vội, thích làm một mình'],
  破军: ['sao phá cũ dựng mới, chủ về táo bạo và dám thay đổi', 'nhiều biến động, chóng chán, khó giữ thành quả'],
};

export const HOA_NATURE = {
  禄: 'chủ về tài lộc và sự thuận lợi', 权: 'chủ về quyền lực và sự chủ động',
  科: 'chủ về danh tiếng và người giúp đỡ', 忌: 'chủ về vướng mắc và lo nghĩ',
} as const;
