package handlers

import (
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"gorm.io/gorm"

	"server/config"
	"server/middleware"
	"server/models"
)

// jwtSecret returns the signing key from the environment, falling back to a
// development-only default. Replace the fallback before going to production.
func jwtSecret() []byte {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "dev-secret-change-me-in-production"
	}
	return []byte(secret)
}

// tokenTTL is how long a JWT is valid after issuance.
const tokenTTL = 24 * time.Hour

// ---------------------------------------------------------------------------
// Login handler
// ---------------------------------------------------------------------------

// Login handles POST /api/v1/auth/login
// It validates credentials, builds a JWT, and returns user info.
func Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 1. Fetch the user by email — must be active and not soft-deleted.
	var user models.User
	result := config.DB.
		Where("email = ? AND is_active = ?", req.Email, true).
		First(&user)

	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid email or password"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database error"})
		return
	}

	// 2. Verify plain password.
	if user.Password != req.Password {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid email or password"})
		return
	}

	// 3. Load the user's active role (most recent non-deleted entry).
	var roleMap models.UserRoleMap
	result = config.DB.
		Where("user_id = ?", user.ID).
		Order("created_at DESC").
		First(&roleMap)

	if result.Error != nil {
		c.JSON(http.StatusForbidden, gin.H{"error": "no role assigned to this user"})
		return
	}

	// 4. Load dept if the role requires one.
	var deptID *uint
	if models.RolesWithDept[roleMap.Role] {
		var deptMap models.UserDeptMap
		result = config.DB.
			Where("user_id = ?", user.ID).
			Order("created_at DESC").
			First(&deptMap)

		if result.Error == nil {
			deptID = &deptMap.DeptID
		}
		// Not having a dept entry is allowed (warn but don't block login).
	}

	// 5. Build JWT claims.
	payload := models.UserPayload{
		ID:           user.ID,
		Name:         user.Name,
		Email:        user.Email,
		Role:         roleMap.Role,
		DeptID:       deptID,
		IsIqacMember: user.IsIqacMember,
		IsBOSMember:  user.IsBOSMember,
	}

	token, err := signToken(payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
		return
	}

	// Set HTTP-only secure cookie for authentication
	secure := os.Getenv("COOKIE_SECURE") == "true"
	c.SetCookie("token", token, int(tokenTTL.Seconds()), "/", "", secure, true)

	c.JSON(http.StatusOK, models.LoginResponse{
		Token: "", // Token is set in cookie; empty string returned in body for security
		User:  payload,
	})
}

// GetMe handles GET /api/v1/auth/me
// It retrieves the authenticated user details from the context.
func GetMe(c *gin.Context) {
	userID, exists := c.Get(middleware.CtxUserID)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "not authenticated"})
		return
	}

	role, _ := c.Get(middleware.CtxUserRole)
	name, _ := c.Get(middleware.CtxUserName)
	email, _ := c.Get(middleware.CtxUserEmail)
	deptIDRaw, _ := c.Get(middleware.CtxUserDeptID)
	isIqac, _ := c.Get(middleware.CtxIsIqacMember)
	isBos, _ := c.Get(middleware.CtxIsBOSMember)

	var deptID *uint
	if deptIDRaw != nil {
		if d, ok := deptIDRaw.(*uint); ok {
			deptID = d
		}
	}

	c.JSON(http.StatusOK, models.UserPayload{
		ID:           userID.(uint),
		Name:         name.(string),
		Email:        email.(string),
		Role:         models.RoleType(role.(string)),
		DeptID:       deptID,
		IsIqacMember: isIqac.(bool),
		IsBOSMember:  isBos.(bool),
	})
}

// Logout handles POST /api/v1/auth/logout
// It clears the authentication cookie on the client.
func Logout(c *gin.Context) {
	secure := os.Getenv("COOKIE_SECURE") == "true"
	// Set MaxAge to -1 to delete the cookie immediately
	c.SetCookie("token", "", -1, "/", "", secure, true)
	c.JSON(http.StatusOK, gin.H{"message": "logged out successfully"})
}

// ---------------------------------------------------------------------------
// JWT helper
// ---------------------------------------------------------------------------

// CustomClaims embeds RegisteredClaims and adds our application-level fields.
type CustomClaims struct {
	UserID       uint             `json:"user_id"`
	Name         string           `json:"name"`
	Email        string           `json:"email"`
	Role         models.RoleType  `json:"role"`
	DeptID       *uint            `json:"dept_id,omitempty"`
	IsIqacMember bool             `json:"is_iqac_member"`
	IsBOSMember  bool             `json:"is_bos_member"`
	jwt.RegisteredClaims
}

// signToken creates and signs a JWT for the given user payload.
func signToken(p models.UserPayload) (string, error) {
	now := time.Now()
	claims := CustomClaims{
		UserID:       p.ID,
		Name:         p.Name,
		Email:        p.Email,
		Role:         p.Role,
		DeptID:       p.DeptID,
		IsIqacMember: p.IsIqacMember,
		IsBOSMember:  p.IsBOSMember,
		RegisteredClaims: jwt.RegisteredClaims{
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(tokenTTL)),
		},
	}
	t := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return t.SignedString(jwtSecret())
}
