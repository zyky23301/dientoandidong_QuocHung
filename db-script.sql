-- Database Setup cho dự án nhắn tin (HungChatDB)
-- Author: Lê Trần Quốc Hưng
-- Mấy chú chạy script này trong SSMS nha

CREATE DATABASE HungChatDB;
GO

USE HungChatDB;
GO

-- Bảng log các cuộc hội thoại
CREATE TABLE ConversationLogs (
    LogID INT IDENTITY(1,1) PRIMARY KEY,
    ParticipantType VARCHAR(50) NOT NULL CHECK (ParticipantType IN ('admin', 'user')),
    MessageBody NVARCHAR(MAX) NOT NULL,
    TimestampAt DATETIME DEFAULT GETDATE(),
    HasBeenEdited BIT DEFAULT 0 -- 0 là chưa sửa, 1 là sửa rồi
);
GO

-- Nạp vài data mồi vô cho có dữ liệu test ban đầu
INSERT INTO ConversationLogs (ParticipantType, MessageBody, TimestampAt, HasBeenEdited)
VALUES 
('admin', N'Chào buổi sáng, bạn cần support gì không?', GETDATE(), 0),
('user', N'App này sài ngon quá, cảm ơn shop!', DATEADD(minute, 1, GETDATE()), 0);
GO
