import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CarritoProvider } from "@/context/CarritoContext";
export const metadata: Metadata = {
  title: "Master Sillas",
  description: "Tienda de sillas de oficina, hogar, gamer y más.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <script src="https://checkout.culqi.com/js/v4" />
        <link
            rel="icon"
            href="/images/logo1.png" 
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CarritoProvider>
        <Navbar />
        <main>{children}</main>
        <Footer />
        </CarritoProvider>

      </body>
    </html>
  );
}
