import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROJECTS, type Project } from "@/lib/projects";

function ProjectCard({ project }: { project: Project }) {
  const Icon = project.icon;

  return (
    <Link
      href={project.href}
      className="group flex flex-col overflow-hidden rounded-2xl bg-card text-card-foreground ring-1 ring-foreground/10 transition hover:-translate-y-1 hover:bg-muted hover:shadow-lg"
    >
      <div className="relative">
        <div className="relative flex aspect-[16/9] items-center justify-center bg-muted">
          {project.image ? (
            <Image src={project.image} alt="" fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />
          ) : (
            <Icon aria-hidden="true" className="size-20 text-muted-foreground/40" strokeWidth={1} />
          )}
        </div>
        <span className="absolute -bottom-6 left-6 flex size-12 items-center justify-center rounded-full bg-background shadow-md ring-1 ring-foreground/10">
          <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-6 pt-8 pb-6">
        <p className="flex items-center justify-center gap-2 text-xs">
          <span className="font-semibold">{project.category}</span>
          <span aria-hidden="true" className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">실습 프로젝트</span>
        </p>
        <h3 className="mt-4 text-center text-xl leading-snug font-bold whitespace-pre-line">
          {project.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-md bg-muted px-2.5 py-1 text-xs group-hover:bg-background">
              {tag}
            </li>
          ))}
        </ul>
        <span className="mt-auto flex items-center gap-3 pt-8 text-sm font-semibold">
          <span className="underline underline-offset-4">프로젝트 상세보기</span>
          <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export function ProjectCards() {
  return (
    <section aria-label="실습 프로젝트 목록" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {PROJECTS.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </section>
  );
}
