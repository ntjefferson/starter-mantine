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
            colors: {
              dark: [
                "#f8f9fa", // dark[0]
                "#b8b8b8", // dark[1]
                "#828282",
                "#696969",
                "#424242",
                "#3b3b3b",
                "#1f1f1f",
                "#141414",
                "#141414",
                "#141414", // dark[9]
              ],
            },
          }}
        >
          <ClientProviders>
            <Notifications />
            <div className="min-h-screen w-full">{children}</div>
          </ClientProviders>
        </MantineProvider>
      </body>
    </html>
  );
}
