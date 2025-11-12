-- CreateTable
CREATE TABLE `AuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `action` VARCHAR(191) NOT NULL,
    `message` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `entity_type` ENUM('Vaga', 'Currículo', 'Entrevista', 'Usuário', 'Outro') NOT NULL,
    `entity_id` VARCHAR(191) NOT NULL,
    `data` JSON NOT NULL,

    INDEX `AuditLog_created_at_idx`(`created_at`),
    INDEX `AuditLog_action_idx`(`action`),
    INDEX `AuditLog_user_id_idx`(`user_id`),
    INDEX `AuditLog_entity_type_entity_id_idx`(`entity_type`, `entity_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
