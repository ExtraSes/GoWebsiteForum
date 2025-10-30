package main

import (
    "context"
    "fmt"
    "log"
    "os"
    "time"

    "github.com/gofiber/fiber/v2"
    "github.com/gofiber/fiber/v2/middleware/logger"
    "github.com/gofiber/fiber/v2/middleware/cors"
    "github.com/gofiber/fiber/v2/middleware/compress"
    "github.com/gofiber/fiber/v2/middleware/recover"
    "github.com/gofiber/fiber/v2/middleware/filesystem"
    "github.com/jackc/pgx/v5/pgxpool"
    "net/http"
)

func main() {
    app := fiber.New(fiber.Config{
        ServerHeader: "GoWebsiteForum",
        AppName:      "GoWebsiteForum",
    })

    app.Use(recover.New())
    app.Use(logger.New())
    app.Use(cors.New())
    app.Use(compress.New(compress.Config{
        Level: compress.LevelBestSpeed,
    }))

    // DB connection
    pool, err := newDBPool()
    if err != nil {
        log.Fatalf("db connect error: %v", err)
    }
    defer pool.Close()

    api := app.Group("/api")
    api.Get("/health", func(c *fiber.Ctx) error {
        return c.JSON(fiber.Map{"status": "ok"})
    })
    api.Get("/libraries", func(c *fiber.Ctx) error {
        ctx, cancel := context.WithTimeout(c.Context(), 5*time.Second)
        defer cancel()

        lang := c.Query("lang")
        if lang == "" {
            rows, err := pool.Query(ctx, `SELECT name FROM public.programming_languages ORDER BY name`)
            if err != nil {
                return fiber.ErrInternalServerError
            }
            defer rows.Close()
            langs := make([]string, 0, 32)
            for rows.Next() {
                var name string
                if err := rows.Scan(&name); err != nil {
                    return fiber.ErrInternalServerError
                }
                langs = append(langs, name)
            }
            return c.JSON(fiber.Map{"languages": langs})
        }

        // categories available for this language (that have libraries)
        catRows, err := pool.Query(ctx, `
            SELECT DISTINCT p.name
            FROM public.libraries l
            JOIN public.programming_languages pl ON pl.id = l.language_id
            JOIN public.purposes p ON p.id = l.purpose_id
            WHERE pl.name = $1
            ORDER BY 1`, lang)
        if err != nil {
            return fiber.ErrInternalServerError
        }
        categories := make([]string, 0, 16)
        for catRows.Next() {
            var cat string
            if err := catRows.Scan(&cat); err != nil {
                catRows.Close()
                return fiber.ErrInternalServerError
            }
            categories = append(categories, cat)
        }
        catRows.Close()

        libRows, err := pool.Query(ctx, `
            SELECT l.name, COALESCE(l.doc_url,'') AS url, p.name AS category
            FROM public.libraries l
            JOIN public.programming_languages pl ON pl.id = l.language_id
            JOIN public.purposes p ON p.id = l.purpose_id
            WHERE pl.name = $1
            ORDER BY p.name, l.name`, lang)
        if err != nil {
            return fiber.ErrInternalServerError
        }
        type Library struct { Name string `json:"name"`; Desc string `json:"desc"`; Cats []string `json:"cats"`; Url string `json:"url"` }
        libraries := make([]Library, 0, 128)
        for libRows.Next() {
            var name, url, cat string
            if err := libRows.Scan(&name, &url, &cat); err != nil {
                libRows.Close()
                return fiber.ErrInternalServerError
            }
            libraries = append(libraries, Library{Name: name, Desc: "", Cats: []string{cat}, Url: url})
        }
        libRows.Close()

        if len(categories) == 0 {
            return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "language not found or no libraries"})
        }

        return c.JSON(fiber.Map{
            "lang":       lang,
            "categories": categories,
            "libraries":  libraries,
            "description": "Справочник популярных библиотек по категориям (из БД)",
        })
    })

    // Serve built frontend from ../web/dist
    // If index.html exists, serve it for any non-API route (SPA fallback)
    distDir := "../web/dist"
    if _, err := os.Stat(distDir); err == nil {
        app.Use("/", filesystem.New(filesystem.Config{
            Root:   http.Dir(distDir),
            Browse: false,
        }))
        app.Use(func(c *fiber.Ctx) error {
            // SPA fallback: return index.html for routes not found and not starting with /api
            if len(c.Path()) >= 4 && c.Path()[:4] == "/api" {
                return fiber.ErrNotFound
            }
            return c.SendFile(distDir + "/index.html")
        })
    }

    port := os.Getenv("PORT")
    if port == "" {
        port = "8080"
    }
    if err := app.Listen(":" + port); err != nil {
        log.Fatal(err)
    }
}

func newDBPool() (*pgxpool.Pool, error) {
    dsn := os.Getenv("DATABASE_URL")
    if dsn == "" {
        host := getenvDefault("PGHOST", "127.0.0.1")
        port := getenvDefault("PGPORT", "5430")
        user := getenvDefault("PGUSER", "postgres_user")
        pass := getenvDefault("PGPASSWORD", "postgres_password")
        db := getenvDefault("PGDATABASE", "postgres_db")
        dsn = fmt.Sprintf("postgres://%s:%s@%s:%s/%s", user, pass, host, port, db)
    }
    cfg, err := pgxpool.ParseConfig(dsn)
    if err != nil {
        return nil, err
    }
    cfg.MaxConns = 5
    return pgxpool.NewWithConfig(context.Background(), cfg)
}

func getenvDefault(key, def string) string {
    if v := os.Getenv(key); v != "" {
        return v
    }
    return def
}


