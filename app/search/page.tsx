import SearchBar from "@/components/SearchBar";
import PageTransition from "@/components/PageTransition";

export const metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-32 md:px-10">
        <h1 className="mb-6 font-display text-4xl">Search</h1>
        <SearchBar autoFocus />
      </div>
    </PageTransition>
  );
}
