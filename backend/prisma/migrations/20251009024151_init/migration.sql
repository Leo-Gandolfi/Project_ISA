-- CreateTable
CREATE TABLE `Region` (
    `id` INTEGER NOT NULL,
    `acronym` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Region_acronym_key`(`acronym`),
    UNIQUE INDEX `Region_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `State` (
    `id` INTEGER NOT NULL,
    `acronym` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `region_id` INTEGER NOT NULL,

    INDEX `State_region_id_idx`(`region_id`),
    UNIQUE INDEX `State_acronym_key`(`acronym`),
    UNIQUE INDEX `State_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Municipality` (
    `id` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `state_id` INTEGER NOT NULL,

    INDEX `Municipality_state_id_idx`(`state_id`),
    UNIQUE INDEX `Municipality_name_state_id_key`(`name`, `state_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `State` ADD CONSTRAINT `State_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `Region`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Municipality` ADD CONSTRAINT `Municipality_state_id_fkey` FOREIGN KEY (`state_id`) REFERENCES `State`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
