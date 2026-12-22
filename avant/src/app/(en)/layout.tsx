import { detectScript } from "@/i18n/detect-script";
import { getSite } from "@/i18n/site";
import { BASE_PATH } from "@/lib/base-path";
import { RootShell, shellMetadata, shellViewport } from "@/views/RootShell";

const site = getSite("en");

export const metadata = shellMetadata(site);
export const viewport = shellViewport;

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootShell
      site={site}
      head={
        <head>
          <script dangerouslySetInnerHTML={{ __html: detectScript(BASE_PATH) }} />
        </head>
      }
    >
      {children}
    </RootShell>
  );
}
