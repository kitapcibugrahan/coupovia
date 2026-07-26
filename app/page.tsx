import HomePage from "./components/HomePage";
import JsonLd from "./components/JsonLd";
import { createJsonLdSchemas, homeMetadata } from "./lib/seo";

export const metadata = homeMetadata;

export default function Home() {
  return (
    <>
      <JsonLd data={createJsonLdSchemas()} />
      <HomePage />
    </>
  );
}
