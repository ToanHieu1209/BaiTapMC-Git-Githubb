import { Link } from "@tanstack/react-router"
import { Separator } from "@/components/ui/separator"
import { ExternalLink } from "lucide-react"

export function AdminFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="shrink-0 border-t bg-background/50">
      <div className="flex flex-col items-center justify-between gap-3 px-4 py-3 md:flex-row md:px-6">
        {/* Left: Copyright */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>© {currentYear} Your Company.</span>
          <span className="hidden sm:inline">All rights reserved.</span>
        </div>

        {/* Center: Version */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs text-muted-foreground">
            v1.0.0
          </span>
        </div>

        {/* Right: Links */}
        <nav className="flex items-center gap-4 text-xs">
          <Link
            to="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Tài liệu
          </Link>
          <Separator orientation="vertical" className="h-3" />
          <Link
            to="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Hỗ trợ
          </Link>
          <Separator orientation="vertical" className="h-3" />
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ExternalLink className="size-3" />
            <span className="hidden sm:inline">GitHub</span>
            <ExternalLink className="size-3 sm:hidden" />
          </a>
        </nav>
      </div>
    </footer>
  )
}
