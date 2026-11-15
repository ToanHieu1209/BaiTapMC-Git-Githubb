import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PageAction = {
  label: string
  to: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "link"
}

type PageShellProps = {
  eyebrow?: string
  title: string
  description: string
  actions?: PageAction[]
  highlights?: string[]
  children?: ReactNode
  className?: string
}

export function PageShell({
  eyebrow,
  title,
  description,
  actions,
  highlights,
  children,
  className,
}: PageShellProps) {
  return (
    <section
      className={cn("mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8", className)}
    >
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-card/85 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.06)] backdrop-blur sm:p-8">
          <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />
          <div className="absolute top-0 -right-12 size-40 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-0 -left-12 size-40 rounded-full bg-amber-200/40 blur-3xl" />

          {eyebrow ? (
            <p className="text-xs font-semibold tracking-[0.32em] text-primary uppercase">
              {eyebrow}
            </p>
          ) : null}

          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            {description}
          </p>

          {actions?.length ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {actions.map((action) => (
                <Button
                  key={action.to}
                  asChild
                  variant={action.variant ?? "default"}
                >
                  <Link to={action.to}>{action.label}</Link>
                </Button>
              ))}
            </div>
          ) : null}

          {highlights?.length ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-border/60 bg-background/80 px-3 py-1 text-xs font-medium text-foreground shadow-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-4">{children}</div>
      </div>
    </section>
  )
}
