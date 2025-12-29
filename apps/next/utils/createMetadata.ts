import { Metadata } from "next";

import { APP_URL } from "@/config";
import { APP_NAME } from '@/shared/constants';

type CreateMetadataInput = {
    title: string;
    description: string;
    override?: Metadata;
}

export const createMetadata = ({ title, description, override }: CreateMetadataInput): Metadata => ({
    title: `${title} | ${APP_NAME}`,
    description: description,
    openGraph: {
      title: `${title} | ${APP_NAME}`,
      description: `${title} | ${APP_NAME}`,
      url: APP_URL,
      siteName: APP_NAME,
      images: [
        {
          url: "/assets/logo/opengraph.png", // Path to your default OG image
          width: 1200,
          height: 630,
          alt: `${APP_NAME} Open Graph Image`,
        },
      ],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${APP_NAME}`,
      description: `${title} | ${APP_NAME}`,
      images: [
        {
          url: "/assets/logo/opengraph.png", // Path to your default Twitter image
          alt: `${APP_NAME} Twitter Image`,
        },
      ],
    },
    ...override,
})
