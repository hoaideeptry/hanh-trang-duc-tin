using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Data.Enums;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Data.Context;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        // 1. Seed tài khoản, khối lớp, hành trình & câu hỏi dụ ngôn nếu chưa có user
        if (!await context.Users.AnyAsync())
        {

        // 2. Tạo tài khoản mẫu
        var adminUser = new User
        {
            Id = Guid.NewGuid(),
            Username = "admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("123456"),
            SaintName = "Phêrô",
            FullName = "Quản Trị Viên Giáo Xứ",
            Role = UserRole.Admin,
            Branch = TnttBranch.HiepSi,
            CreatedAt = DateTime.UtcNow
        };

        var glvUser = new User
        {
            Id = Guid.NewGuid(),
            Username = "glv_maria",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("GLV@2025"),
            SaintName = "Maria",
            FullName = "Maria Nguyễn Thị Thảo",
            Role = UserRole.GLV,
            Branch = TnttBranch.NghiaSi,
            CreatedAt = DateTime.UtcNow
        };

        await context.Users.AddRangeAsync(adminUser, glvUser);

        // 3. Tạo các Khối Giáo lý Giáo phận Xuân Lộc
        var grades = new List<Grade>
        {
            new() { Id = Guid.NewGuid(), Name = "Khai Tâm (Đồng Cỏ Non)", OrderIndex = 1 },
            new() { Id = Guid.NewGuid(), Name = "Xưng Tội 1", OrderIndex = 2 },
            new() { Id = Guid.NewGuid(), Name = "Xưng Tội 2", OrderIndex = 3 },
            new() { Id = Guid.NewGuid(), Name = "Xưng Tội 3", OrderIndex = 4 },
            new() { Id = Guid.NewGuid(), Name = "Thêm Sức 1", OrderIndex = 5 },
            new() { Id = Guid.NewGuid(), Name = "Thêm Sức 2", OrderIndex = 6 },
            new() { Id = Guid.NewGuid(), Name = "Thêm Sức 3", OrderIndex = 7 },
            new() { Id = Guid.NewGuid(), Name = "Sống Đạo 1", OrderIndex = 8 },
            new() { Id = Guid.NewGuid(), Name = "Sống Đạo 2", OrderIndex = 9 },
            new() { Id = Guid.NewGuid(), Name = "Sống Đạo 3", OrderIndex = 10 },
            new() { Id = Guid.NewGuid(), Name = "Vào Đời", OrderIndex = 11 }
        };
        await context.Grades.AddRangeAsync(grades);

        // 4. Tạo Hành trình mẫu (7 Dụ ngôn Mát-thêu 13)
        var journey = new Journey
        {
            Id = Guid.NewGuid(),
            Title = "Hành Trình Năm Thánh 2025: Những Dụ Ngôn Nước Trời",
            Description = "Cùng bé Luce vượt qua 7 chặng hành hương, khám phá mầu nhiệm Nước Trời qua 7 dụ ngôn trong Tin Mừng theo thánh Mát-thêu chương 13.",
            CoverImageUrl = "https://images.unsplash.com/photo-1519817650390-64a93db51149",
            OrderIndex = 1,
            IsActive = true
        };
        await context.Journeys.AddAsync(journey);

        // 5. Tạo 7 Chặng và các câu hỏi trắc nghiệm
        var stage1 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 1,
            Title = "Chặng 1: Dụ ngôn Người Gieo Giống",
            BibleRef = "Mt 13, 1-23",
            IconKey = "seed",
            ThemeColor = "#10B981"
        };

        var stage2 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 2,
            Title = "Chặng 2: Dụ ngôn Cỏ Lùng Trong Ruộng Lúa",
            BibleRef = "Mt 13, 24-30. 36-43",
            IconKey = "wheat",
            ThemeColor = "#F59E0B"
        };

        var stage3 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 3,
            Title = "Chặng 3: Dụ ngôn Hạt Cải Bé Nhỏ",
            BibleRef = "Mt 13, 31-32",
            IconKey = "sprout",
            ThemeColor = "#84CC16"
        };

        var stage4 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 4,
            Title = "Chặng 4: Dụ ngôn Nắm Men Trong Thúng Bột",
            BibleRef = "Mt 13, 33",
            IconKey = "sparkles",
            ThemeColor = "#EAB308"
        };

        var stage5 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 5,
            Title = "Chặng 5: Dụ ngôn Kho Báu Chôn Trong Ruộng",
            BibleRef = "Mt 13, 44",
            IconKey = "gem",
            ThemeColor = "#EC4899"
        };

        var stage6 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 6,
            Title = "Chặng 6: Dụ ngôn Viên Ngọc Quý",
            BibleRef = "Mt 13, 45-46",
            IconKey = "crown",
            ThemeColor = "#8B5CF6"
        };

        var stage7 = new Stage
        {
            Id = Guid.NewGuid(),
            JourneyId = journey.Id,
            OrderIndex = 7,
            Title = "Chặng 7: Dụ ngôn Chiếc Lưới Thả Xuống Biển",
            BibleRef = "Mt 13, 47-50",
            IconKey = "anchor",
            ThemeColor = "#0284C7"
        };

        await context.Stages.AddRangeAsync(stage1, stage2, stage3, stage4, stage5, stage6, stage7);

        // Danh sách câu hỏi cho 7 chặng
        var questions = new List<Question>();

        // --- Chặng 1: Người Gieo Giống ---
        questions.Add(CreateQuestion(
            stage1.Id, adminUser.Id,
            "Trong dụ ngôn Người Gieo Giống, hạt giống tượng trưng cho điều gì?",
            "Mt 13, 19",
            "Chúa Giê-su giải thích: 'Hễ ai nghe Lời rao giảng Nước Trời mà không hiểu, thì quỷ dữ đến cướp đi điều đã được gieo trong lòng'. Do đó hạt giống chính là Lời Chúa.",
            "Lắng nghe Lời Chúa trong Thánh lễ Chúa Nhật với tâm tình sốt mến.",
            new[]
            {
                ("Lời Chúa (Lời rao giảng Nước Trời)", true),
                ("Tiền của bố thí", false),
                ("Công việc làm ăn", false),
                ("Những lời khen ngợi", false)
            }));

        questions.Add(CreateQuestion(
            stage1.Id, adminUser.Id,
            "Hạt giống rơi vào 'đất tốt' sinh hoa kết quả thế nào?",
            "Mt 13, 23",
            "Chúa Giê-su phán: 'Kẻ được gieo trên đất tốt, đó là kẻ nghe Lời và hiểu, thì tất nhiên sinh hoa kết quả và làm ra, kẻ được một trăm, kẻ được sáu mươi, kẻ được ba mươi'.",
            "Mỗi ngày làm một việc tốt nhỏ để Lời Chúa đơm hoa trong tâm hồn em.",
            new[]
            {
                ("Hạt được một trăm, hạt được sáu mươi, hạt được ba mươi", true),
                ("Chỉ sinh đúng mười hạt", false),
                ("Mọc nhanh nhưng khô héo ngay", false),
                ("Không sinh được hạt nào", false)
            }));

        questions.Add(CreateQuestion(
            stage1.Id, adminUser.Id,
            "Hạt giống rơi vào bụi gai bị điều gì làm cho nghẹt ngòi không sinh trái được?",
            "Mt 13, 22",
            "Bụi gai tượng trưng cho những nỗi lo lắng sự đời và bả vinh hoa phú quý làm nghẹt ngòi Lời Chúa.",
            "Bớt thời gian chơi game, dành 5 phút đọc một đoạn Tin Mừng mỗi tối.",
            new[]
            {
                ("Mối lo việc đời và bả vinh hoa phú quý", true),
                ("Thời tiết quá lạnh giá", false),
                ("Bị chim trời ăn mất", false),
                ("Bị người đi đường dẫm đạp", false)
            }));

        // --- Chặng 2: Cỏ Lùng ---
        questions.Add(CreateQuestion(
            stage2.Id, adminUser.Id,
            "Ai là người đã gieo cỏ lùng vào giữa ruộng lúa tốt?",
            "Mt 13, 25. 39",
            "Khi mọi người ngủ, kẻ thù của ông chủ đã đến gieo cỏ lùng vào giữa lúa rồi bỏ đi. Kẻ thù ấy chính là ma quỷ.",
            "Luôn tỉnh thức cầu nguyện để không bị ma quỷ cám dỗ làm điều xấu.",
            new[]
            {
                ("Kẻ thù (Ma quỷ) khi mọi người đang ngủ", true),
                ("Những người thợ làm công", false),
                ("Chính người chủ ruộng", false),
                ("Những người hàng xóm vô tình", false)
            }));

        questions.Add(CreateQuestion(
            stage2.Id, adminUser.Id,
            "Khi các đầy tớ xin đi nhổ cỏ lùng ngay, người chủ đã trả lời thế nào?",
            "Mt 13, 29",
            "Chủ đáp: 'Đừng, sợ rằng khi nhổ cỏ lùng, các anh làm bật luôn cả lúa. Cứ để cả hai cùng lớn lên cho tới mùa gặt'.",
            "Kiên nhẫn và không vội vàng phán xét hay xa lánh bạn bè khi bạn phạm lỗi.",
            new[]
            {
                ("Cứ để cả hai cùng lớn lên cho tới mùa gặt", true),
                ("Hãy nhổ sạch cỏ lùng ngay lập tức", false),
                ("Đốt cháy cả đám ruộng ngay", false),
                ("Bỏ mặc cả ruộng không chăm sóc nữa", false)
            }));

        questions.Add(CreateQuestion(
            stage2.Id, adminUser.Id,
            "Vào ngày mùa gặt (ngày tận thế), cỏ lùng sẽ bị xử lý thế nào?",
            "Mt 13, 30",
            "Chủ bảo thợ gặt: 'Gom cỏ lùng lại, bó thành bó mà đốt đi, còn lúa thì thu vào kho lẫm cho ta'.",
            "Siêng năng xưng tội và canh tân đời sống để luôn là bông lúa tốt của Chúa.",
            new[]
            {
                ("Gom lại, bó thành bó đem đốt đi", true),
                ("Đem cất vào kho chung với lúa", false),
                ("Bán ra chợ lấy tiền", false),
                ("Đem gieo lại cho mùa sau", false)
            }));

        // --- Chặng 3: Hạt Cải ---
        questions.Add(CreateQuestion(
            stage3.Id, adminUser.Id,
            "Nước Trời được Chúa Giê-su ví như hạt cải vì đặc tính nổi bật nào?",
            "Mt 13, 31-32",
            "Hạt cải tuy là hạt nhỏ nhất trong các loại hạt, nhưng khi lớn lên lại trở thành cây to lớn, chim trời có thể đến làm tổ.",
            "Đừng ngại làm việc bác ái nhỏ bé vì Chúa sẽ làm cho nó sinh ơn ích lớn lao.",
            new[]
            {
                ("Tuy nhỏ bé nhất nhưng khi lớn lại thành cây to cho chim trời làm tổ", true),
                ("Có màu sắc sặc sỡ nhất", false),
                ("Có vị ngọt ngào nhất trần gian", false),
                ("Mọc nhanh trong vòng một ngày", false)
            }));

        questions.Add(CreateQuestion(
            stage3.Id, adminUser.Id,
            "Hình ảnh chim trời đến náu ẩn nơi cành cây cải tượng trưng cho điều gì?",
            "Mt 13, 32",
            "Hội Thánh của Chúa từ khởi đầu nhỏ bé tại Giê-ru-sa-lem sẽ lan rộng khắp trần gian, đón nhận mọi dân tộc đến đón nhận ơn cứu độ.",
            "Cầu nguyện cho công cuộc loan báo Tin Mừng cho muôn dân.",
            new[]
            {
                ("Muôn dân thiên hạ tìm được ơn cứu độ và sự bình an trong Hội Thánh Chúa", true),
                ("Mùa đông lạnh giá của loài vật", false),
                ("Sự hủy diệt mùa màng", false),
                ("Các thiên thần không có nơi trú ngụ", false)
            }));

        questions.Add(CreateQuestion(
            stage3.Id, adminUser.Id,
            "Bài học lớn nhất mà em học được từ Dụ ngôn Hạt Cải là gì?",
            "Mt 13, 31-32",
            "Sức mạnh vô song của ân sủng Chúa biến đổi những điều đơn sơ, nhỏ bé thành những điều kỳ diệu lớn lao.",
            "Bắt đầu ngày mới bằng một lời chào vui vẻ và một cử chỉ yêu thương đơn sơ.",
            new[]
            {
                ("Ân sủng và Nước Thiên Chúa âm thầm lớn mạnh từ những khởi đầu khiêm hạ", true),
                ("Chỉ những ai giàu có mới được vào Nước Trời", false),
                ("Nên tránh xa những việc làm nhỏ bé", false),
                ("Hạt giống không cần đất vẫn có thể lớn lên", false)
            }));

        // --- Chặng 4: Nắm Men ---
        questions.Add(CreateQuestion(
            stage4.Id, adminUser.Id,
            "Người phụ nữ trong dụ ngôn đã vùi nắm men vào bao nhiêu đấu bột?",
            "Mt 13, 33",
            "Chúa Giê-su phán: 'Nước Trời cũng giống như chuyện nắm men bà kia lấy vùi vào ba thúng bột, cho đến khi tất cả bột dậy men'.",
            "Trở nên men yêu thương làm lan tỏa niềm vui đến các bạn trong lớp giáo lý.",
            new[]
            {
                ("Ba thúng (đấu) bột", true),
                ("Một thúng bột", false),
                ("Mười thúng bột", false),
                ("Năm thúng bột", false)
            }));

        questions.Add(CreateQuestion(
            stage4.Id, adminUser.Id,
            "Đặc tính nào của men làm nổi bật sức tác động của người Kitô hữu giữa trần gian?",
            "Mt 13, 33",
            "Men tuy ít nhưng thấm nhập sâu xa và làm cho cả khối bột dậy men, biến đổi chất lượng của toàn bộ tấm bánh.",
            "Giữ lời nói trung thực, không nói dối để làm gương sáng cho mọi người chung quanh.",
            new[]
            {
                ("Âm thầm thấm nhập và biến đổi cả khối bột từ bên trong", true),
                ("Làm cho bột có màu đỏ rực rỡ", false),
                ("Tạo tiếng ồn lớn khi nở", false),
                ("Làm cho bột đông cứng lại như đá", false)
            }));

        questions.Add(CreateQuestion(
            stage4.Id, adminUser.Id,
            "Lời mời gọi 'hãy là men muối cho đời' đòi hỏi thiếu nhi chúng ta sống thế nào?",
            "Mt 5, 13; Mt 13, 33",
            "Thiếu nhi Công giáo đem tinh thần bác ái, khiêm nhường và yêu thương của Chúa vào môi trường trường học và gia đình.",
            "Chủ động giúp đỡ cha mẹ quét nhà, rửa bát với nụ cười tươi nở trên môi.",
            new[]
            {
                ("Sống gương mẫu, lan tỏa tinh thần bác ái của Chúa trong gia đình và trường lớp", true),
                ("Tự cô lập mình không chơi với bạn bè lương dân", false),
                ("Chỉ lo cho bản thân mình không cần quan tâm người khác", false),
                ("Đòi hỏi người khác phải phục vụ mình", false)
            }));

        // --- Chặng 5: Kho Báu ---
        questions.Add(CreateQuestion(
            stage5.Id, adminUser.Id,
            "Khi tìm thấy kho báu chôn giấu trong ruộng, người ấy đã làm gì?",
            "Mt 13, 44",
            "Chúa kể: 'Người ấy giấu kho báu lại, rồi vui mừng đi bán tất cả những gì mình có mà mua thửa ruộng ấy'.",
            "Sẵn sàng từ bỏ những thói quen xấu để chọn Chúa là gia nghiệp quý nhất đời em.",
            new[]
            {
                ("Vui mừng đi bán tất cả những gì mình có mà mua thửa ruộng ấy", true),
                ("Lấy trộm kho báu ngay trong đêm", false),
                ("Kể cho mọi người trong làng đến cùng chia", false),
                ("Bỏ đi không quan tâm vì không phải của mình", false)
            }));

        questions.Add(CreateQuestion(
            stage5.Id, adminUser.Id,
            "Tâm trạng của người tìm được kho báu được Tin Mừng mô tả như thế nào?",
            "Mt 13, 44",
            "Tin Mừng ghi rõ người ấy 'vui mừng hớn hở', cho thấy niềm vui tuyệt đối khi nhận ra giá trị vô song của Nước Trời.",
            "Tham dự Thánh lễ với niềm vui hân hoan, không uể oải hay gượng ép.",
            new[]
            {
                ("Hết sức vui mừng hớn hở", true),
                ("Lo sợ run rẩy", false),
                ("Thất vọng buồn rầu", false),
                ("Dửng dưng không cảm xúc", false)
            }));

        questions.Add(CreateQuestion(
            stage5.Id, adminUser.Id,
            "'Kho báu vô giá' lớn nhất của người Kitô hữu chính là ai?",
            "Pl 3, 8; Mt 13, 44",
            "Thánh Phao-lô xác quyết: 'Tôi coi mọi sự là thiệt thòi, so với mối lợi tuyệt vời là được biết Đức Ki-tô Giê-su, Chúa của tôi'.",
            "Cầu nguyện tâm sự với Chúa Giê-su Thánh Thể như người bạn thân nhất.",
            new[]
            {
                ("Chính Chúa Giê-su và ơn cứu độ Nước Trời", true),
                ("Vàng bạc kim cương tích trữ", false),
                ("Nhà lầu xe hơi sang trọng", false),
                ("Điểm số học tập trên lớp", false)
            }));

        // --- Chặng 6: Viên Ngọc Quý ---
        questions.Add(CreateQuestion(
            stage6.Id, adminUser.Id,
            "Người thương gia trong dụ ngôn đi tìm kiếm điều gì?",
            "Mt 13, 45",
            "Chúa Giê-su phán: 'Nước Trời lại giống như chuyện một thương gia đi tìm ngọc đẹp'.",
            "Luôn khao khát tìm kiếm chân lý, điều thiện và sự công chính của Chúa.",
            new[]
            {
                ("Đi tìm những viên ngọc đẹp", true),
                ("Đi tìm kiếm một chức quan lớn", false),
                ("Đi tìm vàng bạc bị thất lạc", false),
                ("Đi buôn bán lương thực", false)
            }));

        questions.Add(CreateQuestion(
            stage6.Id, adminUser.Id,
            "Hành động 'bán tất cả những gì mình có' của người thương gia nói lên bài học gì?",
            "Mt 13, 46",
            "Để đạt được Nước Trời và tình yêu Thiên Chúa, ta phải sẵn sàng đặt Chúa lên trên hết mọi của cải phù vân trần thế.",
            "Chọn vâng lời cha mẹ thay vì cãi lại để làm theo ý riêng của mình.",
            new[]
            {
                ("Giá trị tuyệt đối của Nước Trời vượt lên trên mọi của cải trần gian", true),
                ("Người thương gia bị phá sản trong kinh doanh", false),
                ("Không nên tích trữ tài sản", false),
                ("Viên ngọc chỉ có giá trị tạm thời", false)
            }));

        questions.Add(CreateQuestion(
            stage6.Id, adminUser.Id,
            "Điểm chung cốt lõi giữa dụ ngôn 'Kho Báu' và 'Viên Ngọc Quý' là gì?",
            "Mt 13, 44-46",
            "Cả hai đều nhấn mạnh: Nước Trời quý giá đến mức ai nhận biết cũng sẵn sàng hy sinh tất cả để chiếm hữu được.",
            "Tập thói quen hy sinh một phần tiền quà vặt để bỏ ống heo bác ái giúp người nghèo.",
            new[]
            {
                ("Cả hai đều sẵn sàng bán hết mọi sự để sở hữu được điều quý giá nhất", true),
                ("Cả hai đều diễn ra dưới lòng đất sâu", false),
                ("Cả hai đều cần có nhiều người cùng mua", false),
                ("Cả hai đều không tốn bất cứ chi phí nào", false)
            }));

        // --- Chặng 7: Chiếc Lưới ---
        questions.Add(CreateQuestion(
            stage7.Id, adminUser.Id,
            "Chiếc lưới thả xuống biển gom được những loại cá nào?",
            "Mt 13, 47",
            "Chúa Giê-su phán: 'Nước Trời lại giống như chuyện chiếc lưới thả xuống biển, gom được đủ thứ cá'.",
            "Không phân biệt đối xử, mở rộng vòng tay đón nhận mọi bạn bè xung quanh.",
            new[]
            {
                ("Gom được đủ thứ cá (mọi loài cá)", true),
                ("Chỉ bắt được cá lớn", false),
                ("Chỉ bắt được cá ngon", false),
                ("Chỉ bắt được cá nước ngọt", false)
            }));

        questions.Add(CreateQuestion(
            stage7.Id, adminUser.Id,
            "Khi kéo lưới lên bờ, những người kéo lưới đã làm gì?",
            "Mt 13, 48",
            "Họ ngồi bắt cá tốt cho vào giỏ, còn cá xấu thì vứt ra ngoài. Đó là hình ảnh cuộc phán xét chung.",
            "Sống ngay thẳng trong giờ thi cử, không gian lận để tâm hồn luôn trong sạch trước mặt Chúa.",
            new[]
            {
                ("Lựa cá tốt cho vào giỏ, còn cá xấu thì vứt ra ngoài", true),
                ("Thả tất cả cá trở lại biển", false),
                ("Đem bán toàn bộ không cần chọn lựa", false),
                ("Nấu chín tất cả cá ngay tại bãi biển", false)
            }));

        questions.Add(CreateQuestion(
            stage7.Id, adminUser.Id,
            "Dụ ngôn Chiếc Lưới nhắc nhở chúng ta điều gì về ngày cánh chung (tận thế)?",
            "Mt 13, 49-50",
            "Các thiên thần sẽ đến tách biệt kẻ xấu ra khỏi hàng ngũ người công chính. Ai sống đẹp lòng Chúa sẽ được hưởng phúc vinh quang.",
            "Mỗi tối trước khi đi ngủ, xét mình xem hôm nay đã sống xứng đáng là con ngoan của Chúa chưa.",
            new[]
            {
                ("Sẽ có cuộc phán xét: kẻ công chính được hưởng phúc, kẻ gian ác sẽ bị trừng phạt", true),
                ("Mọi người đều tự động lên thiên đàng bất kể cách sống", false),
                ("Không có sự thưởng phạt đời sau", false),
                ("Chúa sẽ không xét xử hành vi của con người", false)
            }));

        await context.Questions.AddRangeAsync(questions);
        await context.SaveChangesAsync();
        }

        // 6. Seed Bài học Giáo lý Giáo phận Xuân Lộc & Câu hỏi Giáo lý mẫu (nếu bảng Lessons đang trống)
        if (!await context.Lessons.AnyAsync())
        {
            await SeedCatechismLessonsAndQuestionsAsync(context);
        }

        // 7. Đảm bảo Khối Xưng Tội 1 có đầy đủ 38 bài sách "Đến Bàn Tiệc Thánh" (Bài mở đầu + Bài 01-37)
        await EnsureXungToi38LessonsAsync(context);
    }

    private static async Task SeedCatechismLessonsAndQuestionsAsync(AppDbContext context)
    {
        var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Role == UserRole.Admin)
                        ?? await context.Users.FirstOrDefaultAsync();
        if (adminUser == null) return;

        var grades = await context.Grades.OrderBy(g => g.OrderIndex).ToListAsync();
        var khaiTam = grades.FirstOrDefault(g => g.Name.Contains("Khai Tâm"));
        var xungToi1 = grades.FirstOrDefault(g => g.Name.Contains("Xưng Tội 1"));
        var themSuc1 = grades.FirstOrDefault(g => g.Name.Contains("Thêm Sức 1"));
        var songDao1 = grades.FirstOrDefault(g => g.Name.Contains("Sống Đạo 1"));

        var lessons = new List<Lesson>();
        var catechismQuestions = new List<Question>();

        if (khaiTam != null)
        {
            var kt1 = new Lesson { Id = Guid.NewGuid(), GradeId = khaiTam.Id, LessonNumber = 1, Title = "Bài 1: Thiên Chúa tạo dựng muôn loài", SummaryContent = "Thiên Chúa là Đấng tạo dựng trời đất và muôn vật từ hư không vì yêu thương con người." };
            var kt2 = new Lesson { Id = Guid.NewGuid(), GradeId = khaiTam.Id, LessonNumber = 2, Title = "Bài 2: Làm dấu Thánh Giá và Cầu nguyện", SummaryContent = "Dấu Thánh Giá là lời tuyên xưng đức tin vào Thiên Chúa Ba Ngôi: Cha, Con và Thánh Thần." };
            var kt3 = new Lesson { Id = Guid.NewGuid(), GradeId = khaiTam.Id, LessonNumber = 3, Title = "Bài 3: Thiên Chúa là Cha yêu thương", SummaryContent = "Thiên Chúa là Cha trên trời luôn yêu thương, chăm sóc và gìn giữ chúng ta." };
            lessons.AddRange(new[] { kt1, kt2, kt3 });

            catechismQuestions.Add(CreateLessonQuestion(kt1.Id, adminUser.Id, TnttBranch.AuNhi,
                "Ai là Đấng tạo dựng trời đất và muôn loài?", "St 1, 1",
                "Thiên Chúa là Đấng toàn năng đã tạo dựng trời đất và muôn vật hữu hình cũng như vô hình.",
                "Biết tạ ơn Chúa và bảo vệ cây xanh, thiên nhiên xung quanh em.",
                new[] { ("Thiên Chúa", true), ("Các thiên thần", false), ("Con người", false), ("Tự nhiên mà có", false) }));

            catechismQuestions.Add(CreateLessonQuestion(kt2.Id, adminUser.Id, TnttBranch.AuNhi,
                "Khi làm dấu Thánh Giá, chúng ta tuyên xưng mầu nhiệm nào?", "Mt 28, 19",
                "Khi làm dấu Thánh Giá, ta đọc: Nhân danh Cha và Con và Thánh Thần, tuyên xưng Một Chúa Ba Ngôi.",
                "Làm dấu Thánh Giá thật chậm rãi, trang nghiêm trước khi cầu nguyện và ăn cơm.",
                new[] { ("Mầu nhiệm Một Chúa Ba Ngôi", true), ("Mầu nhiệm Các Thánh Thông Công", false), ("Mầu nhiệm Sống Lại", false), ("Mầu nhiệm Truyền Tin", false) }));

            catechismQuestions.Add(CreateLessonQuestion(kt3.Id, adminUser.Id, TnttBranch.AuNhi,
                "Kinh nào Chúa Giê-su đã trực tiếp dạy các môn đệ để thưa chuyện với Chúa Cha?", "Mt 6, 9-13",
                "Chúa Giê-su đã dạy các môn đệ Kinh Lạy Cha để gọi Thiên Chúa là Cha.",
                "Đọc Kinh Lạy Cha sốt sắng mỗi sáng thức dậy và tối trước khi đi ngủ.",
                new[] { ("Kinh Lạy Cha", true), ("Kinh Kính Mừng", false), ("Kinh Sáng Danh", false), ("Kinh Tin Kính", false) }));
        }

        if (xungToi1 != null)
        {
            var xt1 = new Lesson { Id = Guid.NewGuid(), GradeId = xungToi1.Id, LessonNumber = 1, Title = "Bài 1: Bí tích Rửa Tội", SummaryContent = "Bí tích Rửa Tội tẩy sạch tội nguyên tổ, làm ta trở nên con cái Thiên Chúa và chi thể Hội Thánh." };
            var xt2 = new Lesson { Id = Guid.NewGuid(), GradeId = xungToi1.Id, LessonNumber = 2, Title = "Bài 2: Tội lỗi và Lòng thương xót Chúa", SummaryContent = "Tội lỗi làm mất lòng Chúa, nhưng Thiên Chúa luôn giàu lòng thương xót và chờ đợi ta ăn năn trở về." };
            var xt3 = new Lesson { Id = Guid.NewGuid(), GradeId = xungToi1.Id, LessonNumber = 3, Title = "Bài 3: Bí tích Hòa Giải (Xưng Tội)", SummaryContent = "Chúa Giê-su lập Bí tích Hòa Giải để tha thứ các tội ta đã phạm sau khi Rửa Tội." };
            var xt4 = new Lesson { Id = Guid.NewGuid(), GradeId = xungToi1.Id, LessonNumber = 4, Title = "Bài 4: Bí tích Thánh Thể - Bánh Hằng Sống", SummaryContent = "Bí tích Thánh Thể là chính Mình và Máu Chúa Giê-su dưới hình bánh và rượu." };
            lessons.AddRange(new[] { xt1, xt2, xt3, xt4 });

            catechismQuestions.Add(CreateLessonQuestion(xt1.Id, adminUser.Id, TnttBranch.AuNhi,
                "Bí tích nào là cửa ngõ mở đường cho các Bí tích khác và làm ta thành con Thiên Chúa?", "Ga 3, 5",
                "Bí tích Rửa Tội là bí tích đầu tiên, xóa tội nguyên tổ và đưa ta gia nhập Hội Thánh.",
                "Nhớ ngày Rửa Tội của mình và cầu nguyện cho cha mẹ đỡ đầu.",
                new[] { ("Bí tích Rửa Tội", true), ("Bí tích Thêm Sức", false), ("Bí tích Thánh Thể", false), ("Bí tích Xức Dầu", false) }));

            catechismQuestions.Add(CreateLessonQuestion(xt2.Id, adminUser.Id, TnttBranch.AuNhi,
                "Để phạm một tội trọng, cần hội đủ mấy điều kiện?", "1 Ga 5, 16-17",
                "Tội trọng đòi hỏi đủ 3 điều kiện: Điều luật buộc nặng, hiểu biết rõ ràng và hoàn toàn ưng thuận.",
                "Luôn tránh xa dịp tội và giữ tâm hồn ngay thẳng.",
                new[] { ("3 điều kiện: Việc nặng, biết rõ và cố tình ưng theo", true), ("Chỉ cần 1 điều kiện là đủ", false), ("2 điều kiện", false), ("4 điều kiện", false) }));

            catechismQuestions.Add(CreateLessonQuestion(xt3.Id, adminUser.Id, TnttBranch.AuNhi,
                "Khi đi xưng tội, việc nào là quan trọng nhất để được Chúa tha thứ?", "Lc 15, 18-20",
                "Lòng ăn năn dốc lòng chừa thật sự là tâm tình cốt lõi giúp ta lãnh nhận ơn tha thứ.",
                "Xét mình kỹ càng và thành tâm ăn năn trước khi vào tòa giải tội.",
                new[] { ("Thật lòng ăn năn thống hối và dốc lòng chừa", true), ("Chỉ cần đọc thuộc kinh", false), ("Đi xưng cùng lúc với bạn", false), ("Không cần nói rõ tội", false) }));

            catechismQuestions.Add(CreateLessonQuestion(xt4.Id, adminUser.Id, TnttBranch.AuNhi,
                "Trong Bí tích Thánh Thể, bánh và rượu trở nên gì sau lời truyền phép?", "Lc 22, 19-20",
                "Nhờ quyền năng Chúa Thánh Thần và lời truyền phép của linh mục, bánh và rượu trở nên Mình và Máu Chúa Ki-tô.",
                "Giữ thinh lặng, chắp tay trang nghiêm và dọn lòng sạch sẽ trước khi rước lễ.",
                new[] { ("Mình và Máu thật của Chúa Giê-su Ki-tô", true), ("Chỉ là biểu tượng kỷ niệm", false), ("Bánh thơm đặc biệt", false), ("Nước phép thánh hóa", false) }));
        }

        if (themSuc1 != null)
        {
            var ts1 = new Lesson { Id = Guid.NewGuid(), GradeId = themSuc1.Id, LessonNumber = 1, Title = "Bài 1: Chúa Thánh Thần - Ngôi Ba Thiên Chúa", SummaryContent = "Chúa Thánh Thần là Thiên Chúa Ngôi Ba, Đấng thánh hóa, soi sáng và ban sức mạnh cho Hội Thánh." };
            var ts2 = new Lesson { Id = Guid.NewGuid(), GradeId = themSuc1.Id, LessonNumber = 2, Title = "Bài 2: Bảy ơn Chúa Thánh Thần", SummaryContent = "Bảy ơn Chúa Thánh Thần gồm: Khôn ngoan, Hiểu biết, Lo liệu, Sức mạnh, Thông minh, Đạo đức và Kính sợ Thiên Chúa." };
            var ts3 = new Lesson { Id = Guid.NewGuid(), GradeId = themSuc1.Id, LessonNumber = 3, Title = "Bài 3: Bí tích Thêm Sức", SummaryContent = "Bí tích Thêm Sức ban tràn đầy Chúa Thánh Thần để ta mạnh dạn làm chứng cho Chúa." };
            lessons.AddRange(new[] { ts1, ts2, ts3 });

            catechismQuestions.Add(CreateLessonQuestion(ts1.Id, adminUser.Id, TnttBranch.ThieuNhi,
                "Chúa Thánh Thần hiện xuống trên các Tông đồ vào ngày lễ nào?", "Cv 2, 1-4",
                "Vào ngày lễ Ngũ Tuần (50 ngày sau lễ Phục Sinh), Chúa Thánh Thần hiện xuống dưới hình lưỡi lửa.",
                "Cầu xin Chúa Thánh Thần soi sáng trước mỗi giờ học Giáo lý và học văn hóa.",
                new[] { ("Lễ Ngũ Tuần (Lễ Chúa Thánh Thần Hiện Xuống)", true), ("Lễ Giáng Sinh", false), ("Lễ Hiển Linh", false), ("Lễ Thăng Thiên", false) }));

            catechismQuestions.Add(CreateLessonQuestion(ts2.Id, adminUser.Id, TnttBranch.ThieuNhi,
                "Có bao nhiêu ơn Chúa Thánh Thần được ban khi lãnh Bí tích Thêm Sức?", "Is 11, 2",
                "Có 7 ơn Chúa Thánh Thần: Khôn ngoan, Hiểu biết, Lo liệu, Sức mạnh, Thông minh, Đạo đức và Kính sợ Thiên Chúa.",
                "Thực hành ơn Sức Mạnh bằng cách dám làm điều đúng dù bị bạn bè trêu chọc.",
                new[] { ("7 ơn", true), ("5 ơn", false), ("10 ơn", false), ("12 ơn", false) }));

            catechismQuestions.Add(CreateLessonQuestion(ts3.Id, adminUser.Id, TnttBranch.ThieuNhi,
                "Ai là thừa tác viên thông thường ban Bí tích Thêm Sức?", "Cv 8, 14-17",
                "Đức Giám Mục là thừa tác viên thông thường ban Bí tích Thêm Sức qua việc đặt tay và xức dầu Thánh.",
                "Cầu nguyện cho Đức Giám Mục giáo phận Xuân Lộc và các linh mục.",
                new[] { ("Đức Giám Mục", true), ("Thầy Phó tế", false), ("Giáo lý viên", false), ("Cha mẹ đỡ đầu", false) }));
        }

        if (songDao1 != null)
        {
            var sd1 = new Lesson { Id = Guid.NewGuid(), GradeId = songDao1.Id, LessonNumber = 1, Title = "Bài 1: Mười Điều Răn Đức Chúa Trời", SummaryContent = "Mười Điều Răn là con đường tự do và yêu thương dẫn đến hạnh phúc đời đời." };
            var sd2 = new Lesson { Id = Guid.NewGuid(), GradeId = songDao1.Id, LessonNumber = 2, Title = "Bài 2: Tám Mối Phúc Thật", SummaryContent = "Tám Mối Phúc là hiến chương Nước Trời Chúa Giê-su công bố trên núi." };
            lessons.AddRange(new[] { sd1, sd2 });

            catechismQuestions.Add(CreateLessonQuestion(sd1.Id, adminUser.Id, TnttBranch.NghiaSi,
                "Ba điều răn đầu tiên trong Mười Điều Răn nói về bổn phận nào?", "Đnl 6, 5",
                "Ba điều răn đầu dạy ta bổn phận kính mến Thiên Chúa trên hết mọi sự.",
                "Dành ngày Chúa Nhật trọn vẹn cho Chúa và gia đình.",
                new[] { ("Bổn phận kính mến Thiên Chúa", true), ("Bổn phận yêu thương tha nhân", false), ("Bổn phận giữ gìn tài sản", false), ("Bổn phận học hành", false) }));

            catechismQuestions.Add(CreateLessonQuestion(sd2.Id, adminUser.Id, TnttBranch.NghiaSi,
                "Trong Tám Mối Phúc Thật, ai sẽ được gọi là con Thiên Chúa?", "Mt 5, 9",
                "Chúa Giê-su phán: 'Phúc thay ai xây dựng hòa bình, vì họ sẽ được gọi là con Thiên Chúa'.",
                "Chủ động làm hòa khi có xích mích với bạn bè hoặc anh chị em trong nhà.",
                new[] { ("Ai xây dựng hòa bình", true), ("Ai giàu có", false), ("Ai quyền lực", false), ("Ai nói nhiều", false) }));
        }

        if (lessons.Any())
        {
            await context.Lessons.AddRangeAsync(lessons);
            await context.Questions.AddRangeAsync(catechismQuestions);
            await context.SaveChangesAsync();
        }
    }

    private static Question CreateLessonQuestion(
        Guid lessonId,
        Guid createdByUserId,
        TnttBranch branch,
        string content,
        string bibleCitation,
        string explanation,
        string livingWordTip,
        (string Text, bool IsCorrect)[] options)
    {
        var question = new Question
        {
            Id = Guid.NewGuid(),
            LessonId = lessonId,
            CreatedByUserId = createdByUserId,
            Branch = branch,
            Content = content,
            QuestionType = QuestionType.MultipleChoice,
            Difficulty = DifficultyLevel.Easy,
            AllowShuffleOptions = true,
            IsActive = true,
            BibleCitation = bibleCitation,
            Explanation = explanation,
            LivingWordTip = livingWordTip,
            CreatedAt = DateTime.UtcNow
        };

        foreach (var opt in options)
        {
            question.Options.Add(new QuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = question.Id,
                OptionText = opt.Text,
                IsCorrect = opt.IsCorrect
            });
        }

        return question;
    }

    private static async Task EnsureXungToi38LessonsAsync(AppDbContext context)
    {
        var xungToi1 = await context.Grades
            .FirstOrDefaultAsync(g => g.Name.Contains("Xưng Tội 1"))
            ?? await context.Grades.FirstOrDefaultAsync(g => g.Name.Contains("Xưng Tội"));

        if (xungToi1 == null) return;

        var bookLessons = new (int Number, string Title)[]
        {
            (0, "Bài mở đầu: Em học giáo lý"),
            (1, "Bài 01: Thiên Chúa tạo dựng trời và đất"),
            (2, "Bài 02: Thiên Chúa tạo dựng con người"),
            (3, "Bài 03: Sự sa ngã"),
            (4, "Bài 04: Tôi tin kính Đức Giêsu Kitô Con Một Thiên Chúa"),
            (5, "Bài 05: Cuộc khổ nạn của Chúa Giêsu"),
            (6, "Bài 06: Chúa Giêsu sống lại và lên trời"),
            (7, "Bài 07: Tôi tin kính Đức Chúa Thánh Thần"),
            (8, "Bài 08: Thiên Chúa là Cha và Con và Thánh Thần"),
            (9, "Bài 09: Tôi tin có Hội Thánh Công Giáo"),
            (10, "Bài 10: Tổ chức Hội Thánh"),
            (11, "Bài 11: Đức Maria: Mẹ Đức Kitô, Mẹ Hội Thánh"),
            (12, "Bài 12: \"Tôi tin phép tha tội\""),
            (13, "Bài 13: \"Tôi tin xác loài người ngày sau sống lại\""),
            (14, "Bài 14: \"Tôi tin hằng sống vậy\""),
            (15, "Bài 15: Con người, hình ảnh Thiên Chúa"),
            (16, "Bài 16: Lương tâm"),
            (17, "Bài 17: Nhân đức"),
            (18, "Bài 18: Tội lỗi"),
            (19, "Bài 19: Ơn Chúa"),
            (20, "Bài 20: Điều răn thứ nhất: Thờ phượng và kính mến Thiên Chúa"),
            (21, "Bài 21: Điều răn thứ hai: Tôn kính Danh Thiên Chúa"),
            (22, "Bài 22: Điều răn thứ ba: Thánh hóa Chúa nhật"),
            (23, "Bài 23: Điều răn thứ bốn: Thảo kính cha mẹ"),
            (24, "Bài 24: Điều răn thứ năm: Tôn trọng sự sống"),
            (25, "Bài 25: Điều răn thứ sáu và thứ chín: Sống trong sạch"),
            (26, "Bài 26: Điều răn thứ bảy: Giữ sự công bằng"),
            (27, "Bài 27: Điều răn thứ tám: Tôn trọng sự thật"),
            (28, "Bài 28: Điều răn thứ mười: Không tham lam của người"),
            (29, "Bài 29: Phụng vụ"),
            (30, "Bài 30: Bí tích Rửa tội"),
            (31, "Bài 31: Bí tích Thống hối"),
            (32, "Bài 32: Lãnh nhận Bí tích Thống hối"),
            (33, "Bài 33: Bí tích Thánh Thể"),
            (34, "Bài 34: Thánh lễ"),
            (35, "Bài 35: Rước lễ"),
            (36, "Bài 36: Kinh Lạy Cha"),
            (37, "Bài 37: Kinh Lạy Cha, bảy lời cầu xin")
        };

        var existing = await context.Lessons
            .Where(l => l.GradeId == xungToi1.Id)
            .ToListAsync();

        var existingByNum = existing
            .GroupBy(l => l.LessonNumber)
            .ToDictionary(g => g.Key, g => g.First());

        var changed = false;
        foreach (var (num, title) in bookLessons)
        {
            if (existingByNum.TryGetValue(num, out var found))
            {
                if (found.Title != title)
                {
                    found.Title = title;
                    changed = true;
                }
            }
            else
            {
                await context.Lessons.AddAsync(new Lesson
                {
                    Id = Guid.NewGuid(),
                    GradeId = xungToi1.Id,
                    LessonNumber = num,
                    Title = title,
                    SummaryContent = string.Empty
                });
                changed = true;
            }
        }

        if (changed)
        {
            await context.SaveChangesAsync();
        }
    }

    private static Question CreateQuestion(
        Guid stageId,
        Guid createdByUserId,
        string content,
        string bibleCitation,
        string explanation,
        string livingWordTip,
        (string Text, bool IsCorrect)[] options)
    {
        var question = new Question
        {
            Id = Guid.NewGuid(),
            StageId = stageId,
            CreatedByUserId = createdByUserId,
            Content = content,
            QuestionType = QuestionType.MultipleChoice,
            Difficulty = DifficultyLevel.Easy,
            AllowShuffleOptions = true,
            BibleCitation = bibleCitation,
            Explanation = explanation,
            LivingWordTip = livingWordTip,
            CreatedAt = DateTime.UtcNow
        };

        foreach (var opt in options)
        {
            question.Options.Add(new QuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = question.Id,
                OptionText = opt.Text,
                IsCorrect = opt.IsCorrect
            });
        }

        return question;
    }
}
