
import "./globals.css";
import Script from "next/script";

export const metadata = {
  metadataBase: new URL("https://talentlink-topaz.vercel.app"),

  title: {
    default: "TalentLink — Connect Talent with Opportunity",
    template: "%s | TalentLink",
  },

  description:
    "TalentLink connects talented professionals with employers. Discover opportunities, showcase your skills, and build meaningful professional connections.",

  applicationName: "TalentLink",

  keywords: [
    "TalentLink",
    "jobs",
    "recruitment",
    "professional network",
    "career opportunities",
    "hiring",
  ],

  openGraph: {
    title: "TalentLink — Connect Talent with Opportunity",
    description:
      "Discover opportunities, showcase your skills, and build meaningful professional connections.",
    url: "https://talentlink-topaz.vercel.app",
    siteName: "TalentLink",
    images: [
      {
        url: "/og-image.png",
        width: 1648,
        height: 928,
        alt: "TalentLink — Connect Talent with Opportunity",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "TalentLink",
    description: "Connect talent with opportunity.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script
          id="theme-initialization"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var saved=localStorage.getItem('theme');var dark=saved==='dark'||(!saved&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
