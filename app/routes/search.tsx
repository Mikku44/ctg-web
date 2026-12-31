import { useLoaderData, useSearchParams, type LoaderFunction } from "react-router";
import { useMemo } from "react";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { createTourSearch } from "~/lib/tourSearch";
import { revalidateTourList, useTourPagination } from "~/lib/useTourPagination";
import type { Route } from "./+types/search";
import { TourCard, type TourCardProps } from "~/components/featureCard";
import { tourService } from "~/services/tourService";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Search Tours - Creative Tour Guru" },
    {
      name: "description",
      content:
        "Find your next Thailand adventure. Search through curated tours and destinations to match your travel interests.",
    },
  ];
}

export const loader: LoaderFunction = async () => {
    const tours = await tourService.getAllForCard();
    return Response.json({ tours });
};

export const shouldRevalidate = revalidateTourList;

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query")?.trim() || "";
  const { tours } = useLoaderData<{ tours: TourCardProps[] }>();
  const searchTours = useMemo(() => createTourSearch(tours), [tours]);
  const filteredTours = useMemo(() => searchTours(query), [searchTours, query]);
  const { page, totalPages, paginatedTours, handlePageChange } = useTourPagination(filteredTours);

  return (
    <section className="container-x mb-20">
      {/* Header */}
      <div className="text-center md:max-w-[50vw] mx-auto">
        <h1 className="text-4xl font-semibold mt-5">Search Results</h1>
        {query ? (
          <p className="text-zinc-500 text-lg mt-2 mb-6">
            Showing results for <span className="font-medium">“{query}”</span>
          </p>
        ) : (
          <p className="text-zinc-500 text-lg mt-2 mb-6">
            Type a keyword above to find tours and destinations.
          </p>
        )}
      </div>

      {/* Results */}
      {query && paginatedTours.length > 0 ? (
        <>
          <div className="grid md:grid-cols-4 sm:grid-cols-2 grid-cols-1 px-2 gap-6">
            {paginatedTours.map((tour : TourCardProps) => (
              <TourCard
                key={tour.id}
                {...tour}
                target="_self"
              />
            ))}
          </div>

          {/* Pagination */}
          <Stack
            spacing={2}
            direction="row"
            justifyContent="center"
            alignItems="center"
            className="mt-12"
          >
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              color="primary"
              siblingCount={1}
              boundaryCount={1}
            />
          </Stack>
        </>
      ) : (
        query && (
          <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-500">
            <img
              src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
              alt="No results"
              className="w-24 h-24 mb-4 opacity-80"
            />
            <p className="text-lg font-medium text-zinc-700">No tours found</p>
            <p className="text-sm text-zinc-500 mt-1">
              Try searching with another keyword.
            </p>
          </div>
        )
      )}
    </section>
  );
}
