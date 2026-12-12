CREATE TABLE `ingredients` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	CONSTRAINT `ingredients_id` PRIMARY KEY(`id`),
	CONSTRAINT `idx_ingredient_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `recipe_ingredients` (
	`recipe_id` int unsigned NOT NULL,
	`ingredient_id` int unsigned NOT NULL,
	`amount` int unsigned NOT NULL,
	`unit` varchar(10) NOT NULL,
	CONSTRAINT `recipe_ingredients_recipe_id_ingredient_id_pk` PRIMARY KEY(`recipe_id`,`ingredient_id`)
);
--> statement-breakpoint
CREATE TABLE `recipe_tags` (
	`recipe_id` int unsigned NOT NULL,
	`tag_id` int unsigned NOT NULL,
	CONSTRAINT `recipe_tags_recipe_id_tag_id_pk` PRIMARY KEY(`recipe_id`,`tag_id`)
);
--> statement-breakpoint
CREATE TABLE `recipes` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`servings` int unsigned NOT NULL,
	CONSTRAINT `recipes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(50) NOT NULL,
	CONSTRAINT `tags_id` PRIMARY KEY(`id`),
	CONSTRAINT `idx_tag_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
ALTER TABLE `recipe_ingredients` ADD CONSTRAINT `recipe_ingredients_recipe_id_recipes_id_fk` FOREIGN KEY (`recipe_id`) REFERENCES `recipes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `recipe_ingredients` ADD CONSTRAINT `recipe_ingredients_ingredient_id_ingredients_id_fk` FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `recipe_tags` ADD CONSTRAINT `recipe_tags_recipe_id_recipes_id_fk` FOREIGN KEY (`recipe_id`) REFERENCES `recipes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `recipe_tags` ADD CONSTRAINT `recipe_tags_tag_id_tags_id_fk` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE cascade ON UPDATE no action;