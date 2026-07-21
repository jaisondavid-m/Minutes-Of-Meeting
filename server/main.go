package main

import (
	"log"
	"os"

	"github.com/joho/godotenv"
	"server/config"
	"server/models"
	"server/routes"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("[Info] No .env file found or error loading .env, falling back to environment variables")
	} else {
		log.Println(".env file loaded successfully")
	}

	db, err := config.ConnectDatabase()
	if err != nil {
		log.Printf("[Warning] Database connection failed at startup: %v", err)
		log.Println("[Warning] Server will continue running, but DB health will report DOWN.")
	} else {
		log.Println("Database connection verified.")

		// AutoMigrate creates / updates tables for all models.
		// Safe to run on every startup — only adds missing columns/indexes.
		if err := db.AutoMigrate(
			&models.Department{},
			&models.User{},
			&models.UserRoleMap{},
			&models.UserDeptMap{},
		); err != nil {
			log.Fatalf("AutoMigrate failed: %v", err)
		}
		log.Println("Database schema migrated successfully.")
	}

	router := routes.SetupRouter()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting server on port %s...", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Server execution failed: %v", err)
	}
}