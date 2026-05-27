import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep these out of the server bundle: pdfkit reads its font (.afm) data
  // files from disk at runtime, and pg ships native-style dynamic requires.
  serverExternalPackages: ["pdfkit", "pg", "@prisma/adapter-pg"],
};

export default nextConfig;
