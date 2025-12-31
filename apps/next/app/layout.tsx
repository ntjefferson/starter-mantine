import "./globals.css";

import { Roboto } from "next/font/google";

const geist = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-roboto"
});

import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";
// import { Header } from "@/components/layout/Header/Header";
import { ClientProviders } from "@/providers/client";
import { Notifications } from "@mantine/notifications";
import { Header } from "@/components/layout/Header/Header";
// import PlausibleProvider from "next-plausible";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" {...mantineHtmlProps} className={geist.className}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        {/* <PlausibleProvider
          domain="grids.fun"
          taggedEvents
          trackFileDownloads
          trackOutboundLinks
        /> */}
        <ColorSchemeScript forceColorScheme="dark" />
        <MantineProvider
          forceColorScheme="dark"
          theme={{
            fontFamily: "var(--font-roboto), system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
						headings: {
							fontFamily: "var(--font-roboto), system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
						},
            primaryColor: "blue",
          }}
        >
          <ClientProviders>
            <Notifications />
            <Header />
            <div className="min-h-screen w-full">{children}</div>
          </ClientProviders>
        </MantineProvider>
      </body>
    </html>
  );
}
