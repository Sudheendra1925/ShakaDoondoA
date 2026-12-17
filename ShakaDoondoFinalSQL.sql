create database ShakaDhoondo


CREATE TABLE Shaka (
    ShakaId VARCHAR(200) PRIMARY KEY,
    ShakaName VARCHAR(500),
    ShakaType VARCHAR(100),
    Timings VARCHAR(100),
    Nager VARCHAR(100),
    City VARCHAR(100),
    State VARCHAR(100),
    ContactNumber VARCHAR(20),
    Pincode VARCHAR(20),
    Password VARCHAR(100),
    RecoveryMail VARCHAR(100),
    CONSTRAINT unique_shaka_details UNIQUE (ShakaName, Timings, Nager, Pincode)
);

alter table shaka add column Landmark varchar(400)


drop table Shaka