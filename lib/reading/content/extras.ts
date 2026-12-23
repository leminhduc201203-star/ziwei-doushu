import type { TopicKey } from './types';

/** Tóm tắt một câu cho cung Mệnh theo chính tinh (một hoặc hai sao). */
export const MENH_SUMMARY: Record<string, string> = {
  紫微: 'Người có dáng dấp lãnh đạo, tự trọng cao, hợp gánh việc lớn khi có người giúp.',
  天机: 'Người nhanh trí, sống bằng đầu óc, cần kiên trì hơn để thành việc.',
  太阳: 'Người nhiệt tình, rộng lượng, hợp việc trước đám đông, cần biết giữ sức.',
  武曲: 'Người thực tế, cứng cỏi, tự tay làm nên, cần mềm mỏng hơn trong tình cảm.',
  天同: 'Người hiền, có phúc, dễ sống, cần thêm quyết tâm.',
  廉贞: 'Người sắc sảo, có nguyên tắc và cảm xúc mạnh, cần giữ bình tĩnh.',
  天府: 'Người vững vàng, biết giữ gìn, hợp quản lý, cần dám đổi mới.',
  太阴: 'Người tinh tế, giàu tình cảm, tích lũy bền, cần nói ra lòng mình.',
  贪狼: 'Người đa tài, giỏi giao tiếp, cần tập trung và tiết chế.',
  巨门: 'Người giỏi phân tích, ăn nói, cần cẩn thận lời lẽ.',
  天相: 'Người chu đáo, công bằng, hợp vai trò hỗ trợ, cần quyết đoán hơn.',
  天梁: 'Người chín chắn, hay giúp đỡ, gặp khó thường qua được, cần bớt bảo thủ.',
  七杀: 'Người gan dạ, độc lập, hợp thử thách, cần tính đường lui.',
  破军: 'Người dám đổi mới, nhiều biến động, cần giữ lại thành quả.',
  '天府+紫微': 'Vừa biết lãnh đạo vừa biết giữ của; dễ có vị trí, nhưng hay tự mãn và cô độc.',
  '紫微+贪狼': 'Có uy và có duyên; giỏi giao thiệp, nhưng dễ sa vào hưởng thụ.',
  '天相+紫微': 'Có chí, làm việc bài bản; tham vọng lớn nên dễ bất mãn khi chưa được công nhận.',
  '七杀+紫微': 'Quyết đoán, có quyền lực; làm được việc lớn, nhưng áp lực và dễ độc đoán.',
  '破军+紫微': 'Dám cải tổ, không thích khuôn phép; dễ có đột phá, cũng dễ mất lòng người.',
  '天机+太阴': 'Khéo léo, nhạy cảm, hợp việc trí óc và đi lại; tâm trạng hay thay đổi.',
  '天机+巨门': 'Lý luận sắc bén, học giỏi; hay tranh cãi và đổi hướng.',
  '天机+天梁': 'Mưu lược, biết cố vấn; nghĩ nhiều, nói nhiều hơn làm.',
  '太阳+太阴': 'Vừa năng động vừa tinh tế; tâm trạng lúc sáng lúc trầm, dễ phân vân.',
  '太阳+巨门': 'Nhiệt tình, ăn nói tốt, hợp làm trước công chúng; vất vả trước, thành sau.',
  '天梁+太阳': 'Chính trực, có tiếng tốt, hợp chuyên môn và việc công; ít giỏi tính tiền.',
  '天府+武曲': 'Rất vững về tiền bạc và quản lý; hơi khô khan, nặng về thực tế.',
  '武曲+贪狼': 'Có tham vọng và tài kinh doanh, thường khá lên sau tuổi 30; trẻ dễ nóng vội.',
  '天相+武曲': 'Chắc chắn, có trách nhiệm, hợp tài chính và hành chính; hay lo trước lo sau.',
  '七杀+武曲': 'Mạnh mẽ, dám làm dám chịu; dễ cứng rắn quá và gặp va chạm.',
  '武曲+破军': 'Dám bỏ vốn, tay nghề tốt; tiền vào ra mạnh, khó giữ của lúc trẻ.',
  '天同+太阴': 'Dịu dàng, có duyên, hợp nghệ thuật và dịch vụ; dễ ỷ lại, đa sầu.',
  '天同+巨门': 'Hiền nhưng nhiều tâm tư; ăn nói được, trong lòng hay giấu buồn.',
  '天同+天梁': 'Nhân hậu, thích giúp đỡ, hợp y tế, giáo dục; thiếu sự thúc đẩy.',
  '天府+廉贞': 'Có nguyên tắc và biết quản lý; giỏi giao thiệp, trong lòng khá căng.',
  '廉贞+贪狼': 'Tài hoa, cuốn hút; cần đặc biệt giữ mình trước cám dỗ và rắc rối tình cảm.',
  '天相+廉贞': 'Cẩn thận, làm việc theo quy tắc, hợp cơ quan; dễ gò bó.',
  '七杀+廉贞': 'Ý chí mạnh, chịu khó; dễ làm quá sức và nóng nảy.',
  '廉贞+破军': 'Táo bạo, chịu được khổ, dám làm lại từ đầu; cuộc sống nhiều biến động.',
};

/** Thân cư: từ khoảng 30 tuổi, trọng tâm cuộc sống nghiêng về mặt này. */
export const THAN_CU: Record<string, string> = {
  命: 'Sau tuổi 30, tính cách ít thay đổi: bạn tự quyết đời mình, được hay mất đều do chính mình.',
  福德: 'Sau tuổi 30, bạn coi trọng đời sống tinh thần và nếp nhà hơn tiền bạc.',
  官禄: 'Sau tuổi 30, công việc là trọng tâm; dễ quên nghỉ ngơi và gia đình.',
  迁移: 'Sau tuổi 30, cơ hội đến từ việc đi lại và môi trường bên ngoài.',
  财帛: 'Sau tuổi 30, tiền bạc là mối quan tâm lớn; dễ làm quá sức vì tiền.',
  夫妻: 'Sau tuổi 30, hôn nhân ảnh hưởng mạnh tới cuộc sống; chọn bạn đời rất quan trọng.',
};

export type Area = 'self' | 'people' | 'work' | 'home' | 'health';
export const TOPIC_AREA: Record<TopicKey, Area> = {
  overview: 'self', personality: 'self', spirit: 'self',
  love: 'people', family: 'people', children: 'people', friends: 'people', parents: 'people',
  career: 'work', wealth: 'work', move: 'work', home: 'home', health: 'health',
};

interface Extra { kind: 'good' | 'bad'; note: string; text: Record<Area, string>; tip?: string }

/** Phụ tinh đáng chú ý, xếp theo mức ảnh hưởng giảm dần. */
export const EXTRA_STARS: Record<string, Extra> = {
  禄存: { kind: 'good', note: 'Lộc ổn định, biết giữ gìn; đôi khi cô độc, tiết kiệm quá.', text: {
    self: 'Cẩn thận, biết để dành, ít khi rơi vào cảnh thiếu thốn.', people: 'Có người chắc chắn, lo được chuyện vật chất.',
    work: 'Có nguồn thu đều và biết giữ tiền.', home: 'Giữ được nhà cửa, tài sản tăng dần.', health: 'Thể trạng ổn, hồi phục khá.' } },
  左辅: { kind: 'good', note: 'Người giúp đỡ công khai, bền bỉ.', text: {
    self: 'Rộng lượng, đi đâu cũng có người giúp.', people: 'Có người đáng tin luôn ở bên lúc cần.',
    work: 'Có đồng nghiệp hoặc cấp dưới giúp sức.', home: 'Gia đình góp sức khi mua hoặc sửa nhà.', health: 'Khi ốm có người chăm sóc.' } },
  右弼: { kind: 'good', note: 'Người giúp đỡ âm thầm, tình cảm.', text: {
    self: 'Khéo léo, dễ được thương, có người âm thầm hỗ trợ.', people: 'Quan hệ ấm áp, biết nhường nhịn.',
    work: 'Có người giới thiệu cơ hội, hợp tác thuận.', home: 'Trong nhà có người khéo vun vén.', health: 'Được nhắc nhở, chăm sóc chu đáo.' } },
  天魁: { kind: 'good', note: 'Người lớn, cấp trên giúp trực tiếp.', text: {
    self: 'Dễ gặp người đi trước chỉ dẫn, hợp thi cử, bằng cấp.', people: 'Người thân có học thức hoặc vị trí, nâng đỡ được.',
    work: 'Có cấp trên hoặc người có vị trí nâng đỡ.', home: 'Gặp người giúp đúng lúc trong chuyện nhà đất.', health: 'Dễ gặp thầy thuốc giỏi.' } },
  天钺: { kind: 'good', note: 'Cơ hội và sự giúp đỡ gián tiếp.', text: {
    self: 'Có duyên, được giúp mà nhiều khi không biết ai giúp.', people: 'Được người quen ủng hộ, giới thiệu.',
    work: 'Cơ hội đến qua giới thiệu.', home: 'Dễ tìm được chỗ ở hợp ý.', health: 'Có bệnh thường phát hiện kịp.' } },
  文昌: { kind: 'good', note: 'Học hành, giấy tờ, thi cử.', text: {
    self: 'Học tốt, làm việc ngăn nắp, viết lách khá.', people: 'Người thân có học, nói chuyện có lý.',
    work: 'Lợi bằng cấp, giấy tờ, hợp đồng.', home: 'Nhà có không khí học hành, giấy tờ rõ ràng.', health: 'Biết đọc hiểu, theo dõi sức khỏe bài bản.' } },
  文曲: { kind: 'good', note: 'Nghệ thuật, ăn nói, cảm xúc.', text: {
    self: 'Có khiếu nghệ thuật, nói chuyện có duyên.', people: 'Tình cảm tinh tế, biết nói lời hay.',
    work: 'Lợi việc cần sáng tạo và thuyết trình.', home: 'Biết làm đẹp không gian sống.', health: 'Tinh thần dễ thư giãn nhờ âm nhạc, nghệ thuật.' } },
  天马: { kind: 'good', note: 'Đi lại, thay đổi, năng động.', text: {
    self: 'Năng động, thích đi, chịu khó bôn ba.', people: 'Quan hệ mở rộng nhờ đi lại, có thể sống xa nhau.',
    work: 'Càng đi lại, đổi môi trường càng có cơ hội.', home: 'Có thể đổi chỗ ở và khá lên sau mỗi lần đổi.', health: 'Hợp vận động ngoài trời.' } },
  红鸾: { kind: 'good', note: 'Duyên tình cảm, chuyện vui.', text: {
    self: 'Có duyên, dễ gây cảm tình.', people: 'Tình cảm có duyên, hay có tin vui.',
    work: 'Lợi việc tiếp xúc, làm đẹp, dịch vụ.', home: 'Nhà thường có việc vui.', health: 'Tinh thần tươi tắn.' } },
  天喜: { kind: 'good', note: 'Niềm vui, tin mừng.', text: {
    self: 'Lạc quan, dễ mang niềm vui tới người khác.', people: 'Không khí vui vẻ, dễ có tin mừng về cưới hỏi, con cái.',
    work: 'Dễ gặp may nhỏ, được lòng khách hàng.', home: 'Trong nhà có tiếng cười.', health: 'Tâm lý tốt giúp mau khỏe.' } },
  擎羊: { kind: 'bad', note: 'Va chạm, cạnh tranh, dao kéo.', tip: 'Tránh đối đầu và quyết định khi đang nóng.', text: {
    self: 'Cứng rắn, dễ va chạm và nói lời làm đau người khác.', people: 'Dễ cãi gắt, có lúc tổn thương nhau.',
    work: 'Cạnh tranh gắt, dễ mất tiền vì nóng vội.', home: 'Dễ va chạm với hàng xóm hoặc phải sửa chữa lớn.', health: 'Dễ bị thương do vật sắc nhọn hoặc phải tiểu phẫu.' } },
  陀罗: { kind: 'bad', note: 'Chậm trễ, dây dưa, day dứt.', tip: 'Chia việc thành bước nhỏ có hạn chót, việc kéo dài quá thì dứt khoát.', text: {
    self: 'Hay chần chừ, nghĩ mãi chuyện cũ.', people: 'Mâu thuẫn âm ỉ, khó nói dứt.',
    work: 'Công việc, tiền bạc hay bị chậm hoặc nợ dây dưa.', home: 'Thủ tục nhà đất dễ kéo dài.', health: 'Dễ có bệnh dai dẳng, lâu khỏi.' } },
  火星: { kind: 'bad', note: 'Nóng nảy, bất ngờ, bùng nổ.', tip: 'Đếm chậm mười giây trước khi phản ứng, việc lớn để hôm sau hãy quyết.', text: {
    self: 'Nóng tính, làm nhanh nhưng hấp tấp.', people: 'Dễ nổi nóng, chuyện nhỏ thành lớn.',
    work: 'Biến động bất ngờ, dễ quyết vội.', home: 'Cần đề phòng cháy nổ, điện trong nhà.', health: 'Dễ sốt viêm, nóng trong, bị thương bất ngờ.' } },
  铃星: { kind: 'bad', note: 'Bực bội ngấm ngầm, lo âu.', tip: 'Nói ra điều bực mình sớm, đừng tích lại.', text: {
    self: 'Để bụng, bực ngầm, dễ lo âu.', people: 'Giận ngầm, lạnh nhạt mà không nói lý do.',
    work: 'Có áp lực ngầm, đối thủ kín đáo.', home: 'Không khí trong nhà dễ căng.', health: 'Dễ mất ngủ, căng thẳng kéo dài.' } },
  地空: { kind: 'bad', note: 'Hụt, mơ mộng, khó giữ vật chất.', tip: 'Kiểm chứng trước khi tin hoặc làm, luôn giữ một khoản dự phòng.', text: {
    self: 'Nhiều ý tưởng khác người nhưng dễ xa thực tế.', people: 'Dễ hụt hẫng vì kỳ vọng không thành.',
    work: 'Kế hoạch dễ hụt, tiền khó giữ.', home: 'Dễ hụt cơ hội mua nhà hoặc tốn ngoài dự tính.', health: 'Dễ mệt mỏi khó rõ nguyên nhân.' } },
  地劫: { kind: 'bad', note: 'Hao tài, thay đổi đột ngột.', tip: 'Có sẵn phương án dự phòng, tránh vay mượn và bảo lãnh.', text: {
    self: 'Thích đi đường riêng, dễ gặp thay đổi đột ngột.', people: 'Quan hệ dễ đứt quãng hoặc tốn kém vì nhau.',
    work: 'Dễ mất tiền hoặc bị ngắt giữa chừng.', home: 'Dễ hao tiền vì nhà đất.', health: 'Sức khỏe lên xuống, tốn tiền chữa trị.' } },
  天刑: { kind: 'bad', note: 'Nghiêm khắc, luật lệ, dao kéo.', tip: 'Bớt xét nét, giữ giấy tờ đầy đủ.', text: {
    self: 'Nghiêm khắc với mình và người.', people: 'Dễ xét nét, thiếu mềm mỏng.',
    work: 'Dễ gặp chuyện quy định, pháp lý; bù lại hợp ngành luật, y.', home: 'Cần kỹ giấy tờ, dễ có tranh chấp.', health: 'Có thể phải can thiệp y tế, nên khám sớm.' } },
  孤辰: { kind: 'bad', note: 'Cô đơn, tách biệt.', tip: 'Chủ động hẹn gặp người thân, bạn bè mỗi tuần.', text: {
    self: 'Thích một mình, khó mở lòng.', people: 'Có khoảng cách, ít chia sẻ.', work: 'Hay phải làm một mình.', home: 'Nhà vắng, ít sum họp.', health: 'Tinh thần dễ cô đơn.' } },
  寡宿: { kind: 'bad', note: 'Lẻ loi, lạnh nhạt.', tip: 'Nói lời quan tâm trước, đừng chờ người khác.', text: {
    self: 'Kín đáo, dễ thấy lạc lõng.', people: 'Dễ lạnh nhạt hoặc xa nhau một thời gian.', work: 'Ít người cùng chí hướng.', home: 'Ít khi đông đủ mọi người.', health: 'Dễ buồn, nên có người trò chuyện.' } },
  咸池: { kind: 'bad', note: 'Đào hoa: có duyên nhưng dễ vướng tình cảm.', tip: 'Rõ ràng trong chuyện tình cảm, tránh quan hệ mập mờ.', text: {
    self: 'Có duyên với người khác giới nhưng dễ xao lòng.', people: 'Quan hệ dễ xáo trộn vì chuyện yêu đương, sinh hiểu lầm.',
    work: 'Dễ tốn tiền vì tình cảm, ăn chơi.', home: 'Chuyện tình cảm dễ ảnh hưởng nếp nhà.', health: 'Cần sống điều độ, quan hệ an toàn.' } },
  旬空: { kind: 'bad', note: 'Tuần: làm chậm và giảm bớt cả tốt lẫn xấu.', tip: 'Kiên nhẫn, việc này thường khá dần theo thời gian.', text: {
    self: 'Khởi đầu chậm, nhiều việc phải làm lại mới thành.', people: 'Tình cảm đến muộn hoặc lúc gần lúc xa.', work: 'Kết quả đến chậm hơn mong đợi.', home: 'Chuyện nhà cửa thường ổn định muộn.', health: 'Bệnh vặt kéo dài nhưng ít khi nặng.' } },
  截空: { kind: 'bad', note: 'Triệt: cản trở mạnh lúc trẻ, nhẹ dần về sau.', tip: 'Đừng nản vì trắc trở ban đầu, chuẩn bị sẵn phương án hai.', text: {
    self: 'Lúc trẻ hay gặp trở ngại, sau 30 tuổi nhẹ dần.', people: 'Dễ có lúc gián đoạn, xa cách khi còn trẻ.', work: 'Dễ bị ngắt quãng ở giai đoạn đầu.', home: 'Mua nhà lần đầu dễ trục trặc.', health: 'Cần để ý chấn thương tay chân lúc trẻ.' } },
};

type Hoa = '禄' | '权' | '科' | '忌';
/** Bốn sao Hóa của năm sinh. Hóa Kỵ có thêm lời khuyên. */
export const HOA_TEXT: Record<Hoa, Record<TopicKey, string>> = {
  禄: {
    overview: 'Có lộc bẩm sinh: dễ được giúp, dễ có của ăn của để.', personality: 'Dễ mến, cởi mở, biết tạo thiện cảm.',
    love: 'Tình cảm có duyên, người bạn đời giúp mình khá lên.', career: 'Công việc thuận, dễ có cơ hội tăng thu nhập.',
    wealth: 'Đường tiền bạc hanh thông, nhiều nguồn thu.', health: 'Sức khỏe được bù đắp, nhưng dễ ăn uống quá đà.',
    family: 'Anh chị em có tình, hỗ trợ được tiền bạc.', children: 'Con cái mang lại niềm vui, tình cảm gắn bó.',
    move: 'Đi xa có lợi, dễ kiếm tiền ở nơi khác.', friends: 'Bạn bè tốt, hợp tác có lợi.',
    home: 'Có duyên với nhà đất, tài sản dễ tăng.', spirit: 'Sống vui, biết hưởng phúc.', parents: 'Được cha mẹ, cấp trên thương và giúp.',
  },
  权: {
    overview: 'Có năng lực làm chủ, nói có người nghe.', personality: 'Quyết đoán, chủ động, có uy.',
    love: 'Người bạn đời có năng lực, dám gánh vác.', career: 'Dễ có chức quyền, được giao việc quan trọng.',
    wealth: 'Nắm được tiền, giỏi quản lý và đàm phán.', health: 'Sức đề kháng và ý chí chữa bệnh tốt.',
    family: 'Anh chị em có người giỏi, đứng ra lo liệu.', children: 'Con có chí, có tài lãnh đạo.',
    move: 'Ra ngoài có tiếng nói, tự mở được đường.', friends: 'Quen người có năng lực, có vị trí.',
    home: 'Tự quyết được chuyện nhà đất, dễ mở rộng.', spirit: 'Có lập trường, biết mình muốn gì.', parents: 'Cha mẹ hoặc cấp trên có quyền, nâng đỡ được.',
  },
  科: {
    overview: 'Có tiếng tốt, gặp khó thường có người gỡ giúp.', personality: 'Nhã nhặn, hiểu biết, biết giữ thể diện.',
    love: 'Quan hệ tôn trọng nhau, người bạn đời có học thức.', career: 'Lợi thi cử, bằng cấp, danh tiếng nghề nghiệp.',
    wealth: 'Tiền đến nhờ chuyên môn và uy tín.', health: 'Dễ gặp thầy thuốc phù hợp, bệnh nhẹ đi.',
    family: 'Anh chị em có học, cư xử đúng mực.', children: 'Con học khá, ngoan ngoãn.',
    move: 'Đi xa hợp du học, công tác chuyên môn.', friends: 'Bạn bè có hiểu biết, giúp nâng mình lên.',
    home: 'Nhà cửa trang nhã, giấy tờ rõ ràng.', spirit: 'Tâm hồn thanh nhã, thích học hỏi.', parents: 'Cha mẹ coi trọng việc học, cư xử đúng mực.',
  },
  忌: {
    overview: 'Hay lo nghĩ và tự làm khó mình, việc đến tay thường phải làm kỹ hơn người khác.', personality: 'Dễ cố chấp, nghĩ tiêu cực, tự trách.',
    love: 'Tình cảm dễ vướng mắc, nặng lòng hoặc hiểu lầm kéo dài.', career: 'Công việc nhiều áp lực, dễ gặp trở ngại hoặc thay đổi.',
    wealth: 'Tiền bạc dễ thất thoát hoặc kẹt vốn.', health: 'Sức khỏe cần để ý nhiều hơn người khác, không nên chủ quan.',
    family: 'Anh chị em dễ có chuyện khó nói, thiệt thòi vì nhau.', children: 'Phải lo nghĩ nhiều vì con, cách dạy dễ không hợp.',
    move: 'Ra ngoài dễ gặp phiền phức, đi lại trắc trở.', friends: 'Dễ thiệt vì bạn bè, bị nhờ vả hoặc hiểu lầm.',
    home: 'Chuyện nhà đất dễ rắc rối, tốn tiền sửa chữa.', spirit: 'Khó thư thái, hay mất ngủ vì lo.', parents: 'Khó hợp với cha mẹ hoặc phải lo nhiều cho cha mẹ.',
  },
};
export const KY_TIP: Record<TopicKey, string> = {
  overview: 'Tập trung vào điều kiểm soát được, nhờ người tin cậy nhìn giúp khi bế tắc.', personality: 'Khi buồn, viết ra điều xảy ra thật và điều mình tự suy diễn.',
  love: 'Đừng để giận quá ba ngày, cần thì nhờ người tư vấn.', career: 'Làm chắc từng bước, tránh đổi việc khi đang có mâu thuẫn.',
  wealth: 'Không bảo lãnh, không vay để đầu tư, kiểm tra giấy tờ hai lần.', health: 'Khám tổng quát mỗi năm, có triệu chứng kéo dài thì đi khám ngay.',
  family: 'Giữ chuyện tiền bạc tách khỏi tình cảm.', children: 'Kiên nhẫn, hỏi thêm giáo viên hoặc chuyên gia khi cần.',
  move: 'Kiểm tra giấy tờ, bảo hiểm, lịch trình trước khi đi.', friends: 'Không cho mượn số tiền lớn, không ký thay.',
  home: 'Nhờ người có chuyên môn xem pháp lý và chất lượng nhà.', spirit: 'Giữ giờ ngủ cố định; lo âu kéo dài thì gặp chuyên gia.', parents: 'Chia sẻ việc chăm sóc với anh chị em, giữ lời nói nhẹ nhàng.',
};

/** Khi sao Hóa của đại vận hoặc năm rơi vào một mặt. */
export const HOA_PERIOD: Record<Hoa, string> = {
  禄: 'thuận lợi hơn, dễ có kết quả.', 权: 'chủ động hơn, được trao thêm quyền quyết định, đi kèm áp lực.',
  科: 'có người giúp, dễ được ghi nhận.', 忌: 'dễ vướng mắc, nên làm chậm và kiểm tra kỹ.',
};
