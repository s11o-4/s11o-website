package main

import (
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/s11o-4/s11o-website/web"
)

func main() {
	staticFS, err := fs.Sub(web.FS, "static")
	if err != nil {
		log.Fatalf("static assets: %v", err)
	}

	indexHTML, err := fs.ReadFile(web.FS, "templates/index.html")
	if err != nil {
		log.Fatalf("index template: %v", err)
	}

	mux := http.NewServeMux()

	mux.Handle("/static/", http.StripPrefix("/static/", http.FileServer(http.FS(staticFS))))

	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(indexHTML)
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}

	fmt.Printf("s11o.me server listening on :%s\n", port)
	log.Fatal(srv.ListenAndServe())
}
