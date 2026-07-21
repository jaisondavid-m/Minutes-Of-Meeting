package models

import (
	"time"

	"gorm.io/gorm"
)

// RoleType is a strict string alias for user roles.
type RoleType string

const (
	RoleAdmin           RoleType = "admin"
	RoleAcademicCouncil RoleType = "academic_council"
	RoleHOD             RoleType = "hod"
	RoleFaculty         RoleType = "faculty"
	RoleStudent         RoleType = "student"
)

// RolesWithDept are the only roles that should have a user_dept_map entry.
var RolesWithDept = map[RoleType]bool{
	RoleHOD:     true,
	RoleFaculty: true,
	RoleStudent: true,
}

// ---------------------------------------------------------------------------
// Department
// ---------------------------------------------------------------------------

// Department maps to the `departments` table.
type Department struct {
	ID        uint           `gorm:"primaryKey;autoIncrement"  json:"id"`
	Name      string         `gorm:"type:varchar(100);uniqueIndex;not null" json:"name"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index"                     json:"-"`
}

// ---------------------------------------------------------------------------
// User
// ---------------------------------------------------------------------------

// User maps to the `users` table.
// Role and department are intentionally kept in separate mapping tables.
type User struct {
	ID           uint           `gorm:"primaryKey;autoIncrement"          json:"id"`
	Name         string         `gorm:"type:varchar(150);not null"        json:"name"`
	Email        string         `gorm:"type:varchar(150);uniqueIndex;not null" json:"email"`
	Password     string         `gorm:"type:varchar(255);not null"        json:"-"`
	IsIqacMember bool           `gorm:"default:false"                     json:"is_iqac_member"`
	IsBOSMember  bool           `gorm:"default:false"                     json:"is_bos_member"`
	IsActive     bool           `gorm:"default:true"                      json:"is_active"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	// UpdatedBy holds the ID of the admin who last modified this record.
	UpdatedBy    *uint          `gorm:"default:null"                      json:"updated_by"`
	DeletedAt    gorm.DeletedAt `gorm:"index"                             json:"-"`
}

// ---------------------------------------------------------------------------
// UserRoleMap
// ---------------------------------------------------------------------------

// UserRoleMap maps to the `user_role_map` table.
// One active (non-deleted) row per user is the recommended constraint.
// Enforce uniqueness: UNIQUE(user_id) WHERE deleted_at IS NULL (partial index,
// handled via a raw migration if needed — GORM AutoMigrate does the basic index).
type UserRoleMap struct {
	ID        uint           `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID    uint           `gorm:"not null;index"           json:"user_id"`
	Role      RoleType       `gorm:"type:varchar(30);not null" json:"role"`
	CreatedAt time.Time      `json:"created_at"`
	DeletedAt gorm.DeletedAt `gorm:"index"                    json:"-"`

	// Associations (preloaded when needed)
	User User `gorm:"foreignKey:UserID" json:"-"`
}

// ---------------------------------------------------------------------------
// UserDeptMap
// ---------------------------------------------------------------------------

// UserDeptMap maps to the `user_dept_map` table.
// Only populated for roles: hod, faculty, student.
// admin and academic_council must NOT have entries here.
type UserDeptMap struct {
	ID        uint           `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID    uint           `gorm:"not null;index"           json:"user_id"`
	DeptID    uint           `gorm:"not null;index"           json:"dept_id"`
	CreatedAt time.Time      `json:"created_at"`
	DeletedAt gorm.DeletedAt `gorm:"index"                    json:"-"`

	// Associations
	User       User       `gorm:"foreignKey:UserID" json:"-"`
	Department Department `gorm:"foreignKey:DeptID" json:"-"`
}

// ---------------------------------------------------------------------------
// Auth DTOs
// ---------------------------------------------------------------------------

// LoginRequest is the expected JSON body for POST /api/v1/auth/login.
type LoginRequest struct {
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

// LoginResponse is the JSON returned on successful login.
type LoginResponse struct {
	Token  string      `json:"token"`
	User   UserPayload `json:"user"`
}

// UserPayload is the public user info embedded in the login response and JWT claims.
type UserPayload struct {
	ID           uint     `json:"id"`
	Name         string   `json:"name"`
	Email        string   `json:"email"`
	Role         RoleType `json:"role"`
	DeptID       *uint    `json:"dept_id,omitempty"`
	IsIqacMember bool     `json:"is_iqac_member"`
	IsBOSMember  bool     `json:"is_bos_member"`
}
