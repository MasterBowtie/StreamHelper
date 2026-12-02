-- =============================================
-- Scripture Schema Migration
-- Original -> Updated Schema
-- =============================================

-- 1. Create original Scripture table if missing
CREATE TABLE IF NOT EXISTS scripture (
    id INT NOT NULL AUTO_INCREMENT,
    date DATETIME,
    reference VARCHAR(191),
    book INT,
    createdAt DATETIME,
    md CHAR(5),
    updatedAt DATETIME,
    body JSON,

    PRIMARY KEY (id)
);

-- 2. create Scripture Reference table
CREATE TABLE IF NOT EXISTS scripture_collections (
    collection_id INT NOT NULL,
    name VARCHAR(50) NOT NULL,
    create_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (collection_id)
);

-- 3. Populate Scripture Reference categories
INSERT INTO scripture_collections (collection_id, name) 
VALUES 
    (1, "Old Testament"),
    (2, "New Testament"),
    (3, "Book of Mormon"),
    (4, "Doctrine & Covenants"),
    (5, "Pearl of Great Price"),
    (6, "General Conference")
ON DUPLICATE KEY UPDATE
    name = VALUES(name);

-- 4. Rename original Scripture columns
ALTER TABLE scripture
    RENAME COLUMN id TO scripture_id,
    RENAME COLUMN book TO collection_id,
    RENAME COLUMN md TO month_day,
    RENAME COLUMN createdAt TO created_at,
    RENAME COLUMN updatedAt TO updated_at;

-- 5. Update Scripture column definitions
ALTER TABLE scripture
    MODIFY COLUMN scripture_id INT NOT NULL AUTO_INCREMENT,
    MODIFY COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    MODIFY COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    MODIFY COLUMN body TEXT;

-- -- 6. Add Scripture Reference foreign key
ALTER TABLE scripture
    ADD CONSTRAINT fk_scripture_collections
    FOREIGN KEY (collection_id)
    REFERENCES scripture_collections(collection_id);

-- 7. Create index for quick lookup on Scripture Month Day
CREATE INDEX idx_scripture_month_day ON scripture(month_day);

    
