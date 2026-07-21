package middleware

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"

	"server/models"
)

// jwtSecret returns the signing key — must match the one in handlers/auth.go.
func jwtSecret() []byte {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "dev-secret-change-me-in-production"
	}
	return []byte(secret)
}

// Context keys for downstream handlers to read.
const (
	CtxUserID       = "user_id"
	CtxUserEmail    = "user_email"
	CtxUserName     = "user_name"
	CtxUserRole     = "user_role"
	CtxUserDeptID   = "user_dept_id"
	CtxIsIqacMember = "is_iqac_member"
	CtxIsBOSMember  = "is_bos_member"
)

// CustomClaims mirrors the structure used when signing tokens in handlers/auth.go.
type CustomClaims struct {
	UserID       uint            `json:"user_id"`
	Name         string          `json:"name"`
	Email        string          `json:"email"`
	Role         models.RoleType `json:"role"`
	DeptID       *uint           `json:"dept_id,omitempty"`
	IsIqacMember bool            `json:"is_iqac_member"`
	IsBOSMember  bool            `json:"is_bos_member"`
	jwt.RegisteredClaims
}

// RequireAuth validates the JWT in the 'token' cookie or Authorization header.
// On success it injects the user's claims into the Gin context.
// Handlers can read them with c.GetUint(CtxUserID), c.GetString(CtxUserRole), etc.
func RequireAuth(c *gin.Context) {
	var tokenStr string

	// 1. Try to read from cookie named 'token'
	if cookie, err := c.Cookie("token"); err == nil && cookie != "" {
		tokenStr = cookie
	}

	// 2. Fall back to Authorization header
	if tokenStr == "" {
		authHeader := c.GetHeader("Authorization")
		if authHeader != "" {
			parts := strings.SplitN(authHeader, " ", 2)
			if len(parts) == 2 && strings.EqualFold(parts[0], "Bearer") {
				tokenStr = parts[1]
			}
		}
	}

	if tokenStr == "" {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "authentication required"})
		return
	}

	claims := &CustomClaims{}

	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return jwtSecret(), nil
	})

	if err != nil || !token.Valid {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid or expired token"})
		return
	}


	// Inject claims into context for downstream handlers.
	c.Set(CtxUserID, claims.UserID)
	c.Set(CtxUserEmail, claims.Email)
	c.Set(CtxUserName, claims.Name)
	c.Set(CtxUserRole, string(claims.Role))
	c.Set(CtxUserDeptID, claims.DeptID)
	c.Set(CtxIsIqacMember, claims.IsIqacMember)
	c.Set(CtxIsBOSMember, claims.IsBOSMember)

	c.Next()
}

// RequireRole is a convenience middleware that restricts access to specific roles.
// Use after RequireAuth: v1.GET("/admin-only", middleware.RequireAuth, middleware.RequireRole(models.RoleAdmin), handler)
func RequireRole(allowed ...models.RoleType) gin.HandlerFunc {
	allowedSet := make(map[models.RoleType]bool, len(allowed))
	for _, r := range allowed {
		allowedSet[r] = true
	}

	return func(c *gin.Context) {
		roleStr, _ := c.Get(CtxUserRole)
		role := models.RoleType(roleStr.(string))

		if !allowedSet[role] {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "you do not have permission to access this resource"})
			return
		}
		c.Next()
	}
}
