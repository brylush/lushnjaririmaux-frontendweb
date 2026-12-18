CREATE TABLE `meal_plan_recipes` (
	`meal_plan_id` int unsigned NOT NULL,
	`recipe_id` int unsigned NOT NULL,
	`day` int unsigned NOT NULL,
	`servings` int unsigned NOT NULL,
	CONSTRAINT `meal_plan_recipes_meal_plan_id_day_recipe_id_pk` PRIMARY KEY(`meal_plan_id`,`day`,`recipe_id`)
);
--> statement-breakpoint
CREATE TABLE `meal_plans` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`user_id` int unsigned NOT NULL,
	`week_start` date NOT NULL,
	CONSTRAINT `meal_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `meal_plan_recipes` ADD CONSTRAINT `meal_plan_recipes_meal_plan_id_meal_plans_id_fk` FOREIGN KEY (`meal_plan_id`) REFERENCES `meal_plans`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `meal_plan_recipes` ADD CONSTRAINT `meal_plan_recipes_recipe_id_recipes_id_fk` FOREIGN KEY (`recipe_id`) REFERENCES `recipes`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `meal_plans` ADD CONSTRAINT `meal_plans_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;