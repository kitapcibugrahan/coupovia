import Navbar from "@/app/components/Navbar";
import SearchResults from "@/app/components/SearchResults";
import { getSearchResults } from "@/app/lib/search";
import { generateShoppingInsight } from "@/app/lib/shopping-insight";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const result = await getSearchResults(query);
  const insight = result.product ? await generateShoppingInsight(result) : null;

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <SearchResults query={query} result={result} insight={insight} />
      </main>
    </>
  );
}
