using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Data.Enums;
using Microsoft.EntityFrameworkCore;

namespace HanhTrangDucTin.Data.Context;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        // 1. Kiểm tra nếu đã có dữ liệu thì không seed lại
        if (await context.Users.AnyAsync())
        {
            return;
        }

        // 2. Tạo tài khoản mẫu
        var adminUser = new User
        {
            Id = Guid.NewGuid(),
            Username = "admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@2025"),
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
