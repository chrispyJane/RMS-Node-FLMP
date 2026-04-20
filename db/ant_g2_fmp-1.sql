------Create Table
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(50) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `bio` VARCHAR(255),
  `phone` VARCHAR(10) UNIQUE,
  `avatar` VARCHAR(1000),
  `role` TINYINT(1) UNSIGNED NOT NULL COMMENT '1: client, 2: freelancer, 3: admin',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);

CREATE TABLE users_otp (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT ,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `otp` VARCHAR(6) NOT NULL,
    `otp_verified` TINYINT(1) UNSIGNED NOT NULL DEFAULT 1 COMMENT '1: false, 2:true',
    `expired_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE users_token (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT ,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `token` VARCHAR(255) NOT NULL,
    `expired_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE client_profiles (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL UNIQUE,
    `company_name` VARCHAR(255),
    `location` VARCHAR(255),
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE freelancer_profiles (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL UNIQUE,
    `portfolio_link` VARCHAR(255),
    `average_rating` DECIMAL(3,2) DEFAULT 0.00,
    `rating_updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE freelancer_skills (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `freelancer_id` BIGINT UNSIGNED NOT NULL,
    `skill_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE skills (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `name` VARCHAR(50),
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE services (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `title` VARCHAR(255) not null,
    `description` TEXT,
    `thumbnail` VARCHAR(1000),
    `price_min` DECIMAL(10,2),
    `price_max` DECIMAL(10,2),
    `freelancer_id` BIGINT UNSIGNED NOT NULL, -- created_by
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE jobs (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `title` VARCHAR(255) not null,
    `description` TEXT,
    `thumbnail` VARCHAR(1000),
    `budget` DECIMAL(10,2),
    `deadline` DATETIME,
    `tag` TINYINT(1) UNSIGNED NOT NULL DEFAULT 1 COMMENT '1: normal, 2:urgent',
    `status` TINYINT(1) UNSIGNED NOT NULL DEFAULT 1 COMMENT '1: open, 2:hired , 3:completed',
    `client_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE applications (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `job_id` BIGINT UNSIGNED NOT NULL,
    `freelancer_id` BIGINT UNSIGNED NOT NULL,
    `message` TEXT,
    `attachment` VARCHAR(1000),
    `status` TINYINT(1) UNSIGNED NOT NULL DEFAULT 1 COMMENT '1: pending, 2:approved , 3:rejected',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE services_categories (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `service_id` BIGINT UNSIGNED NOT NULL,
    `categories_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE job_categories (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `job_id` BIGINT UNSIGNED NOT NULL,
    `categories_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE categories (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `name` VARCHAR(50),
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE reviews (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `job_id` BIGINT UNSIGNED ,
    `freelancer_id` BIGINT UNSIGNED NOT NULL,
    `client_id` BIGINT UNSIGNED NOT NULL,
    `comment` TEXT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

CREATE TABLE notifications (
    `id` BIGINT UNSIGNED AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(255),
    `message` TEXT,
    `type` ENUM('job', 'proposal', 'system', 'review', 'other') DEFAULT 'system',
    `is_read` TINYINT(1) UNSIGNED NOT NULL DEFAULT 1 COMMENT '1:false , 2:true',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
);

---Alter Table (Relationship)
ALTER TABLE users_token
ADD CONSTRAINT `fk_userstoken_user_id`
FOREIGN KEY (`user_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;
-- client_profiles.user_id -> users.id
ALTER TABLE client_profiles
ADD CONSTRAINT `fk_clientprofiles_user_id`
FOREIGN KEY (`user_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- freelancer_profiles.user_id -> users.id
ALTER TABLE freelancer_profiles
ADD CONSTRAINT `fk_freelancerprofiles_user_id`
FOREIGN KEY (`user_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- freelancer_skills.freelancer_id -> freelancer_profiles.id
ALTER TABLE freelancer_skills
ADD CONSTRAINT `fk_freelancerskills_freelancer_id`
FOREIGN KEY (`freelancer_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- freelancer_skills.skill_id -> skills.id
ALTER TABLE freelancer_skills
ADD CONSTRAINT `fk_freelancerskills_skill_id`
FOREIGN KEY (`skill_id`) 
REFERENCES `skills`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- services.freelancer_id -> freelancer_profiles.id
ALTER TABLE services
ADD CONSTRAINT `fk_services_freelancer_id`
FOREIGN KEY (`freelancer_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- services_categories.service_id -> services.id
ALTER TABLE services_categories
ADD CONSTRAINT `fk_servicescategories_service_id`
FOREIGN KEY (`service_id`) 
REFERENCES `services`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- services_categories.categories_id -> categories.id
ALTER TABLE services_categories
ADD CONSTRAINT `fk_servicescategories_category_id`
FOREIGN KEY (`categories_id`) 
REFERENCES `categories`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- jobs.client_id -> client_profiles.id
ALTER TABLE jobs
ADD CONSTRAINT `fk_jobs_client_id`
FOREIGN KEY (`client_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- job_categories.job_id -> jobs.id
ALTER TABLE job_categories
ADD CONSTRAINT `fk_jobcategories_job_id`
FOREIGN KEY (`job_id`) 
REFERENCES `jobs`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- job_categories.categories_id -> categories.id
ALTER TABLE job_categories
ADD CONSTRAINT `fk_jobcategories_category_id`
FOREIGN KEY (`categories_id`) 
REFERENCES `categories`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- applications.job_id -> jobs.id
ALTER TABLE `applications`
ADD CONSTRAINT `fk_applications_job_id`
FOREIGN KEY (`job_id`) 
REFERENCES `jobs`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- applications.freelancer_id -> freelancer_profiles.id
ALTER TABLE applications
ADD CONSTRAINT `fk_applications_freelancer_id`
FOREIGN KEY (`freelancer_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- reviews.job_id -> jobs.id
ALTER TABLE reviews
ADD CONSTRAINT `fk_reviews_job_id`
FOREIGN KEY (`job_id`) 
REFERENCES `jobs`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- reviews.freelancer_id -> freelancer_profiles.id
ALTER TABLE reviews
ADD CONSTRAINT `fk_reviews_freelancer_id`
FOREIGN KEY (`freelancer_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- reviews.client_id -> client_profiles.id
ALTER TABLE reviews
ADD CONSTRAINT `fk_reviews_client_id`
FOREIGN KEY (`client_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

-- notifications.user_id -> users.id
ALTER TABLE notifications
ADD CONSTRAINT `fk_notifications_user_id`
FOREIGN KEY (`user_id`) 
REFERENCES `users`(`id`)
ON UPDATE CASCADE
ON DELETE CASCADE;

ALTER TABLE freelancer_skills
ADD UNIQUE (freelancer_id, skill_id);

ALTER TABLE notifications 
ADD COLUMN target_type ENUM('job','application','review','user','other') NULL AFTER type;

ALTER TABLE notifications 
ADD COLUMN target_id BIGINT NULL AFTER target_type;

ALTER TABLE reviews 
ADD COLUMN rating TINYINT NOT NULL AFTER client_id;

ALTER TABLE freelancer_profiles
MODIFY updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;


-----update social media link for user : 10/02/2026
ALTER TABLE `users`
ADD COLUMN `telegram_link` VARCHAR(255) NULL AFTER `avatar`,
ADD COLUMN `facebook_link` VARCHAR(255) NULL AFTER `telegram_link`,
ADD COLUMN `instagram_link` VARCHAR(255) NULL AFTER `facebook_link`,
ADD COLUMN `linkedin_link` VARCHAR(255) NULL AFTER `instagram_link`,
ADD COLUMN `twitter_link` VARCHAR(255) NULL AFTER `linkedin_link`;


