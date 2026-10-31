// Package web embeds the static assets and templates of the s11o.me site
// so the server can be deployed as a single binary.
package web

import "embed"

// FS contains the web/static and web/templates directories.
//
//go:embed templates static
var FS embed.FS
