package routes

import (
	"github.com/gin-gonic/gin"
	"server/handlers"
	"server/middleware"
)

func SetupRouter() *gin.Engine {

	r := gin.Default()

	// Use custom CORS middleware to support client requests with credentials
	r.Use(middleware.CORSMiddleware())

	api := r.Group("/api")
	{
		v1 := api.Group("/v1")
		{
			// Health
			v1.GET("/health", handlers.HealthCheck)

			// Auth (public)
			auth := v1.Group("/auth")
			{
				auth.POST("/login", handlers.Login)
				auth.POST("/logout", handlers.Logout)
			}

			// Protected routes
			protected := v1.Group("")
			protected.Use(middleware.RequireAuth)
			{
				protected.GET("/auth/me", handlers.GetMe)
			}
		}
	}

	return r
}

