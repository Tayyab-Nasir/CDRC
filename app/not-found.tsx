import type { Metadata } from "next";
import Site from "./site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <Site page="not-found" />;
}
