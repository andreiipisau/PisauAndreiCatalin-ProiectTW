-- Schema SwiftFixIT, Etapa 11
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)
-- Tabela entității este "tichete"; users și categorii (categorii de echipament) rămân.

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS swiftfixit
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE swiftfixit;

DROP TABLE IF EXISTS tichete;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Categoriile de echipament (PC, Laptop, Server, Periferice)
CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE tichete (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  rezolvat BOOLEAN NOT NULL DEFAULT FALSE,
  eticheta ENUM('hardware', 'software', 'retea') NOT NULL DEFAULT 'hardware',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tichete_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_tichete_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_tichete_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES ('PC'), ('Laptop'), ('Server'), ('Periferice');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Marina Demo', 'marina@swiftfixit.local',
   '$2b$10$a8jVTV3IRlUsE4tkcJdj1ecDKa.hcYKahus./QVRj6G82a6IwHi8C'),
  (2, 'Bogdan Demo', 'bogdan@swiftfixit.local',
   '$2b$10$a8jVTV3IRlUsE4tkcJdj1ecDKa.hcYKahus./QVRj6G82a6IwHi8C');

-- Tichete diferite pentru fiecare utilizator, ca separarea datelor să se vadă
INSERT INTO tichete (user_id, categorie_id, titlu, rezolvat, eticheta) VALUES
  (1, 2, 'Înlocuire display laptop Dell', FALSE, 'hardware'),
  (1, 1, 'Instalare Windows 11', TRUE, 'software'),
  (1, 4, 'Configurare router Wi-Fi', FALSE, 'retea'),
  (2, 3, 'Backup server nu mai rulează', FALSE, 'software'),
  (2, NULL, 'Cablu de rețea defect', FALSE, 'retea');
