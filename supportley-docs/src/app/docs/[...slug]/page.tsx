import type { ComponentType } from "react";
import type { Metadata } from "next";
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from "fumadocs-ui/page";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { notFound } from "next/navigation";
import { source } from "@/lib/source";
import { FeedbackWidget } from "@/components/feedback";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const page = source.getPage(slug);

  if (!page) notFound();

  const tree = source.getPageTree();
  const data = page.data as unknown as {
    body: ComponentType;
    toc: { title: string; url: string; depth: number }[];
    full?: boolean;
    title?: string;
    description?: string;
  };

  return (
    <DocsLayout
      tree={tree}
      nav={{
        title: (
          <div className="flex items-center gap-2 font-display text-xl font-semibold">
            <img src="/logo.png" alt="Supportley" className="size-14" />
          </div>
        ),
        url: "/",
        transparentMode: "none",
      }}
      links={[
        {
          text: "Docs",
          url: "/docs/getting-started/introduction",
          type: "main",
          active: "nested-url",
        },
        {
          text: "API Reference",
          url: "/docs/api-reference/authentication",
          type: "main",
          active: "nested-url",
        },
        {
          text: "Changelog",
          url: "/docs/changelog",
          type: "main",
        },
        {
          type: "custom",
          children: (
            <a
              href="https://app.supportley.app"
              className="inline-flex items-center rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
            >
              Back to App
            </a>
          ),
        },
      ]}
      sidebar={{
        defaultOpenLevel: 1,
      }}
      searchToggle={{
        enabled: true,
      }}
      themeSwitch={{
        enabled: true,
        mode: "light-dark-system",
      }}
    >
      <DocsPage
        toc={data.toc}
        full={data.full}
        tableOfContent={{
          style: "normal",
          enabled: true,
        }}
        tableOfContentPopover={{
          enabled: true,
        }}
      >
        <DocsTitle>{data.title}</DocsTitle>
        <DocsDescription>{data.description}</DocsDescription>
          <DocsBody>
            <data.body />
            <FeedbackWidget />
          </DocsBody>
        </DocsPage>
    </DocsLayout>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = source.getPage(slug);

  if (!page) return {};

  const data = page.data as unknown as {
    title?: string;
    description?: string;
  };

  return {
    title: data.title,
    description: data.description,
    openGraph: {
      title: data.title ? `${data.title} | Supportley Docs` : "Supportley Docs",
      description: data.description,
    },
  };
}
