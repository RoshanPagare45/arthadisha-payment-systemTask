CREATE DATABASE ArthadishaReceiptDB;
GO

USE ArthadishaReceiptDB;
GO


CREATE TABLE Receipts
(
    ReceiptId INT IDENTITY(1,1) PRIMARY KEY,

    ReceiptNo INT NOT NULL UNIQUE,

    ReceiptDate DATE NOT NULL,

    CustomerName NVARCHAR(200) NOT NULL,

    Amount DECIMAL(12,2) NOT NULL,

    PaymentMode NVARCHAR(20) NOT NULL,

    ChequeNo NVARCHAR(100) NULL,

    PaymentDate DATE NULL,

    Period NVARCHAR(50) NULL,

    AMC NVARCHAR(200) NULL,

    DrawnOn NVARCHAR(200) NULL,

    ByHand NVARCHAR(200) NULL,

    BillNo NVARCHAR(100) NULL,

    BillDate DATE NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSDATETIME(),

    UpdatedAt DATETIME2 NULL
);
GO