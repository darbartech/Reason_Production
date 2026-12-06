// TypeScript declaration shims for Next.js submodules
declare module "next" {
  export interface Metadata {
    [key: string]: any;
  }
  export interface Viewport {
    [key: string]: any;
  }
  export interface MetadataRoute {
    [key: string]: any;
  }
  export namespace MetadataRoute {
    export interface Sitemap {
      [key: string]: any;
    }
    export interface Robots {
      [key: string]: any;
    }
  }
  const next: any;
  export default next;
}

declare module "next/link" {
  import React from "react";
  export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string | object;
    as?: string | object;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
    passHref?: boolean;
    prefetch?: boolean;
    locale?: string | false;
  }
  const Link: React.ForwardRefExoticComponent<LinkProps & React.RefAttributes<HTMLAnchorElement>>;
  export default Link;
}

declare module "next/image" {
  import React from "react";
  export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string | any;
    alt: string;
    width?: number | string;
    height?: number | string;
    fill?: boolean;
    loader?: (props: any) => string;
    quality?: number | string;
    priority?: boolean;
    loading?: "eager" | "lazy";
    placeholder?: "blur" | "empty";
    blurDataURL?: string;
    unoptimized?: boolean;
  }
  const Image: React.FC<ImageProps>;
  export default Image;
}

declare module "next/navigation" {
  export function useRouter(): {
    push(href: string, options?: any): void;
    replace(href: string, options?: any): void;
    refresh(): void;
    back(): void;
    forward(): void;
    prefetch(href: string, options?: any): void;
  };
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
  export function useParams(): Record<string, string | string[]>;
  export function redirect(url: string, type?: any): never;
  export function notFound(): never;
}

declare module "next/headers" {
  export function cookies(): Promise<{
    get(name: string): { name: string; value: string } | undefined;
    set(name: string, value: string, options?: any): void;
    delete(name: string): void;
    has(name: string): boolean;
    getAll(): Array<{ name: string; value: string }>;
  }>;
  export function headers(): Promise<Headers>;
}

declare module "next/server" {
  export class NextRequest extends Request {
    nextUrl: URL;
    cookies: any;
  }
  export class NextResponse extends Response {
    static json(body: any, init?: ResponseInit): NextResponse;
    static redirect(url: string | URL, init?: number | ResponseInit): NextResponse;
    static next(init?: any): NextResponse;
    cookies: any;
  }
}

declare module "next/server.js" {
  export * from "next/server";
}

declare module "next/types.js" {
  export type Metadata = any;
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export type Viewport = any;
}

declare module "next/dist/lib/metadata/types/metadata-interface.js" {
  export type Metadata = any;
  export type ResolvingMetadata = any;
  export type ResolvingViewport = any;
  export type Viewport = any;
}

declare module "next/font/local" {
  export interface LocalFontOptions {
    src: string | Array<{ path: string; weight?: string; style?: string }>;
    variable?: string;
    display?: string;
    weight?: string;
    style?: string;
  }
  export default function localFont(options: LocalFontOptions): {
    className: string;
    variable: string;
    style: { fontFamily: string };
  };
}

declare module "next/script" {
  import React from "react";
  export interface ScriptProps extends React.ScriptHTMLAttributes<HTMLScriptElement> {
    strategy?: "beforeInteractive" | "afterInteractive" | "lazyOnload" | "worker";
    onLoad?: () => void;
    onReady?: () => void;
    onError?: () => void;
  }
  const Script: React.FC<ScriptProps>;
  export default Script;
}
