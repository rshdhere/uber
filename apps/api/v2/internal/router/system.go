package router

import (
	"launchbase/internal/handler"

	"github.com/labstack/echo/v4"
)

func registerSystemRoutes(r *echo.Echo, h *handler.Handlers) {
	api := r.Group("/api/v2")
	api.GET("/status", h.Health.CheckHealth)

	api.Static("/static", "static")

	api.GET("/docs", h.OpenAPI.ServeOpenAPIUI)
}
