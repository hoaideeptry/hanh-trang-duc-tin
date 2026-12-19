-- ============================================================================
-- Script: Chuẩn hóa 5 Khối Giáo Lý (Production SQL Server / Somee)
-- Mục tiêu:
--   1. Chuẩn hóa bảng Grades về đúng 5 khối:
--      1) Khối Khai Tâm (bỏ "(Đồng Cỏ Non)")
--      2) Khối Xưng Tội (gộp Xưng Tội 1, 2, 3)
--      3) Khối Thêm Sức (gộp Thêm Sức 1, 2, 3)
--      4) Khối Sống Đạo (gộp Sống Đạo 1, 2, 3)
--      5) Khối Vào Đời
--   2. Chuyển toàn bộ Lessons và ParishClasses từ các khối cũ sang 5 khối chuẩn
--      (giữ nguyên toàn bộ LessonId và QuestionId, không làm mất dữ liệu).
--   3. Xóa các bản ghi Grades thừa sau khi đã chuyển dữ liệu.
-- ============================================================================

SET XACT_ABORT ON;
BEGIN TRANSACTION;

DECLARE @KhaiTamId UNIQUEIDENTIFIER;
DECLARE @XungToiId UNIQUEIDENTIFIER;
DECLARE @ThemSucId UNIQUEIDENTIFIER;
DECLARE @SongDaoId UNIQUEIDENTIFIER;
DECLARE @VaoDoiId UNIQUEIDENTIFIER;

-- 1. Tìm hoặc tạo ID chuẩn cho từng Khối
SELECT TOP 1 @KhaiTamId = Id FROM Grades
WHERE Name = N'Khối Khai Tâm' OR Name LIKE N'%Khai Tâm%'
ORDER BY OrderIndex;

IF @KhaiTamId IS NULL
BEGIN
    SET @KhaiTamId = NEWID();
    INSERT INTO Grades (Id, Name, OrderIndex) VALUES (@KhaiTamId, N'Khối Khai Tâm', 1);
END
ELSE
BEGIN
    UPDATE Grades SET Name = N'Khối Khai Tâm', OrderIndex = 1 WHERE Id = @KhaiTamId;
END

SELECT TOP 1 @XungToiId = Id FROM Grades
WHERE Name = N'Khối Xưng Tội' OR Name LIKE N'%Xưng Tội 1%' OR Name LIKE N'%Xưng Tội%'
ORDER BY CASE WHEN Name = N'Khối Xưng Tội' THEN 0 ELSE 1 END, OrderIndex;

IF @XungToiId IS NULL
BEGIN
    SET @XungToiId = NEWID();
    INSERT INTO Grades (Id, Name, OrderIndex) VALUES (@XungToiId, N'Khối Xưng Tội', 2);
END
ELSE
BEGIN
    UPDATE Grades SET Name = N'Khối Xưng Tội', OrderIndex = 2 WHERE Id = @XungToiId;
END

SELECT TOP 1 @ThemSucId = Id FROM Grades
WHERE Name = N'Khối Thêm Sức' OR Name LIKE N'%Thêm Sức 1%' OR Name LIKE N'%Thêm Sức%'
ORDER BY CASE WHEN Name = N'Khối Thêm Sức' THEN 0 ELSE 1 END, OrderIndex;

IF @ThemSucId IS NULL
BEGIN
    SET @ThemSucId = NEWID();
    INSERT INTO Grades (Id, Name, OrderIndex) VALUES (@ThemSucId, N'Khối Thêm Sức', 3);
END
ELSE
BEGIN
    UPDATE Grades SET Name = N'Khối Thêm Sức', OrderIndex = 3 WHERE Id = @ThemSucId;
END

SELECT TOP 1 @SongDaoId = Id FROM Grades
WHERE Name = N'Khối Sống Đạo' OR Name LIKE N'%Sống Đạo 1%' OR Name LIKE N'%Sống Đạo%'
ORDER BY CASE WHEN Name = N'Khối Sống Đạo' THEN 0 ELSE 1 END, OrderIndex;

IF @SongDaoId IS NULL
BEGIN
    SET @SongDaoId = NEWID();
    INSERT INTO Grades (Id, Name, OrderIndex) VALUES (@SongDaoId, N'Khối Sống Đạo', 4);
END
ELSE
BEGIN
    UPDATE Grades SET Name = N'Khối Sống Đạo', OrderIndex = 4 WHERE Id = @SongDaoId;
END

SELECT TOP 1 @VaoDoiId = Id FROM Grades
WHERE Name = N'Khối Vào Đời' OR Name LIKE N'%Vào Đời%'
ORDER BY CASE WHEN Name = N'Khối Vào Đời' THEN 0 ELSE 1 END, OrderIndex;

IF @VaoDoiId IS NULL
BEGIN
    SET @VaoDoiId = NEWID();
    INSERT INTO Grades (Id, Name, OrderIndex) VALUES (@VaoDoiId, N'Khối Vào Đời', 5);
END
ELSE
BEGIN
    UPDATE Grades SET Name = N'Khối Vào Đời', OrderIndex = 5 WHERE Id = @VaoDoiId;
END

-- 2. Chuyển toàn bộ Lessons từ các khối cũ/lẻ về 5 khối chuẩn
UPDATE l
SET l.GradeId = CASE
    WHEN g.Name LIKE N'%Khai Tâm%' THEN @KhaiTamId
    WHEN g.Name LIKE N'%Xưng Tội%' THEN @XungToiId
    WHEN g.Name LIKE N'%Thêm Sức%' THEN @ThemSucId
    WHEN g.Name LIKE N'%Sống Đạo%' THEN @SongDaoId
    WHEN g.Name LIKE N'%Vào Đời%' THEN @VaoDoiId
    ELSE l.GradeId
END
FROM Lessons l
INNER JOIN Grades g ON l.GradeId = g.Id
WHERE g.Id NOT IN (@KhaiTamId, @XungToiId, @ThemSucId, @SongDaoId, @VaoDoiId);

-- 3. Chuyển toàn bộ ParishClasses từ các khối cũ/lẻ về 5 khối chuẩn
UPDATE pc
SET pc.GradeId = CASE
    WHEN g.Name LIKE N'%Khai Tâm%' THEN @KhaiTamId
    WHEN g.Name LIKE N'%Xưng Tội%' THEN @XungToiId
    WHEN g.Name LIKE N'%Thêm Sức%' THEN @ThemSucId
    WHEN g.Name LIKE N'%Sống Đạo%' THEN @SongDaoId
    WHEN g.Name LIKE N'%Vào Đời%' THEN @VaoDoiId
    ELSE pc.GradeId
END
FROM ParishClasses pc
INNER JOIN Grades g ON pc.GradeId = g.Id
WHERE g.Id NOT IN (@KhaiTamId, @XungToiId, @ThemSucId, @SongDaoId, @VaoDoiId);

-- 4. Xóa các bản ghi Grades cũ/trùng lặp không còn sử dụng
DELETE FROM Grades
WHERE Id NOT IN (@KhaiTamId, @XungToiId, @ThemSucId, @SongDaoId, @VaoDoiId);

COMMIT TRANSACTION;

-- 5. Kiểm tra kết quả sau khi gộp
SELECT
    g.OrderIndex,
    g.Name AS GradeName,
    g.Id AS GradeId,
    COUNT(DISTINCT l.Id) AS TotalLessons,
    COUNT(q.Id) AS TotalQuestions
FROM Grades g
LEFT JOIN Lessons l ON l.GradeId = g.Id
LEFT JOIN Questions q ON q.LessonId = l.Id AND q.IsActive = 1
GROUP BY g.OrderIndex, g.Name, g.Id
ORDER BY g.OrderIndex;
