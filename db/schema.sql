-- Pryon site database. Safe to run again: every statement is IF NOT EXISTS.
-- All times are stored in UTC.

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL DEFAULT 'Admin',
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  admin_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS rate_hits (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  bucket VARCHAR(160) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX rate_bucket (bucket, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS leads (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  company VARCHAR(160) NOT NULL DEFAULT '',
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(190) NOT NULL,
  services JSON NOT NULL,
  budget VARCHAR(80) NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  source VARCHAR(255) NOT NULL DEFAULT '',
  status ENUM('new','contacted','qualified','won','lost','spam') NOT NULL DEFAULT 'new',
  note TEXT NULL,
  email_status ENUM('pending','sent','failed','off') NOT NULL DEFAULT 'pending',
  email_error VARCHAR(500) NOT NULL DEFAULT '',
  ip VARCHAR(64) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX leads_status (status, created_at),
  INDEX leads_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS settings (
  name VARCHAR(64) PRIMARY KEY,
  value JSON NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS posts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(190) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  excerpt VARCHAR(400) NOT NULL DEFAULT '',
  answer TEXT NOT NULL,
  takeaways JSON NOT NULL,
  faqs JSON NOT NULL,
  content MEDIUMTEXT NOT NULL,
  cover_image VARCHAR(255) NOT NULL DEFAULT '',
  cover_alt VARCHAR(200) NOT NULL DEFAULT '',
  tags JSON NOT NULL,
  author VARCHAR(120) NOT NULL DEFAULT '',
  seo_title VARCHAR(200) NOT NULL DEFAULT '',
  seo_description VARCHAR(320) NOT NULL DEFAULT '',
  noindex TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX posts_live (status, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- when a published post's address changes, the old one redirects permanently
CREATE TABLE IF NOT EXISTS slug_redirects (
  old_slug VARCHAR(190) PRIMARY KEY,
  post_id INT UNSIGNED NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Claude access (MCP). One row per approved connection; disconnecting sets revoked_at.
CREATE TABLE IF NOT EXISTS oauth_grants (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id INT UNSIGNED NOT NULL,
  client_id VARCHAR(255) NOT NULL,
  scopes VARCHAR(120) NOT NULL,
  resource VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  last_used_at DATETIME NULL,
  revoked_at DATETIME NULL,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- sign-in codes, access tokens and refresh tokens: only their hashes are stored
CREATE TABLE IF NOT EXISTS oauth_codes (
  code_hash CHAR(64) PRIMARY KEY,
  grant_id INT UNSIGNED NOT NULL,
  redirect_uri VARCHAR(255) NOT NULL,
  code_challenge VARCHAR(128) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  FOREIGN KEY (grant_id) REFERENCES oauth_grants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS oauth_tokens (
  token_hash CHAR(64) PRIMARY KEY,
  grant_id INT UNSIGNED NOT NULL,
  kind ENUM('access','refresh') NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  FOREIGN KEY (grant_id) REFERENCES oauth_grants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- what was changed through Claude
CREATE TABLE IF NOT EXISTS mcp_log (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  grant_id INT UNSIGNED NOT NULL,
  action VARCHAR(40) NOT NULL,
  post_id INT UNSIGNED NULL,
  title VARCHAR(200) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (grant_id) REFERENCES oauth_grants(id) ON DELETE CASCADE,
  INDEX mcp_log_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
