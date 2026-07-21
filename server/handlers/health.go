package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"server/config"
	"server/models"
)

func HealthCheck(c *gin.Context) {
	status := "UP"
	checks := map[string]string{
		"server": "UP",
	}

	if config.DB == nil {
		status = "DOWN"
		checks["database"] = "DOWN - DB config missing or uninitialized"
	} else {
		sqlDB, err := config.DB.DB()
		if err != nil {
			status = "DOWN"
			checks["database"] = "DOWN - Failed to get sql.DB handle: " + err.Error()
		} else {
			// Ping the database to verify live connection
			if err := sqlDB.Ping(); err != nil {
				status = "DOWN"
				checks["database"] = "DOWN - Connection ping failed: " + err.Error()
			} else {
				checks["database"] = "UP"
			}
		}
	}

	httpStatus := http.StatusOK
	if status == "DOWN" {
		httpStatus = http.StatusServiceUnavailable
	}

	c.JSON(httpStatus, models.HealthResponse{
		Status:    status,
		Timestamp: time.Now().UTC(),
		Checks:    checks,
	})
}
