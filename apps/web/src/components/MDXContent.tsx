"use client";

import { MDXRemote, type MDXRemoteSerializeResult } from "next-mdx-remote";
import type { ReactNode } from "react";
import { InlineCode } from "./CodeBlock";

interface MDXContentProps {
  source: MDXRemoteSerializeResult;
}

const components = {
  pre: (props: { children?: ReactNode }): JSX.Element => (
    <pre className="p-4 bg-zinc-900 rounded-lg overflow-x-auto text-sm font-mono my-4">{props.children}</pre>
  ),
  code: (props: { children?: ReactNode; className?: string }): JSX.Element => {
    if (props.className) return <code {...props} />;
    return <InlineCode {...props} />;
  },
  a: (props: { href?: string; children?: ReactNode }): JSX.Element => (
    <a {...props} target={props.href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer" />
  ),
};

export function MDXContent({ source }: MDXContentProps): JSX.Element {
  return (
    <div className="prose-article">
      <MDXRemote {...source} components={components} />
    </div>
  );
}
