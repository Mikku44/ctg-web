import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import type { Route } from "./+types/tours";
import { TourCard, type TourCardProps } from "~/components/featureCard";
import { tourService } from "~/services/tourService";
import { useLoaderData, type LoaderFunction } from "react-router";
import { revalidateTourList, useTourPagination } from "~/lib/useTourPagination";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "Book Tickets Online – Creative Tour Guru" },
        {
            name: "description",
            content:
                "Book tour tickets easily and securely with Creative Tour Guru. Choose your preferred date, check availability, and get instant confirmation."
        },
        {
            name: "keywords",
            content:
                "tour tickets, book tickets online, Thailand tours, Creative Tour Guru, instant booking, travel tickets"
        }
    ];
}

export const loader: LoaderFunction = async () => {
    const items = await tourService.getAllForCard();
    return Response.json(items);
};

export const shouldRevalidate = revalidateTourList;

export default function Tours() {
    const tourList = useLoaderData<TourCardProps[]>();
    const { page, totalPages, paginatedTours, handlePageChange } = useTourPagination(tourList);

    return (
        <section className="container-x mb-20">
            {/* Header */}
            <div className="">
                <section className="flex justify-between items-center mb-2">
                    <div className="">
                        <h1 className="text-4xl font-semibold mt-5">Explore Tours Destination</h1>
                        <p className=" text-zinc-500">{tourList.length || 0} Tours found.</p>
                    </div>
                </section>

                {/* Tour cards */}
                {paginatedTours.length > 0 ? (
                    <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-6">
                        {paginatedTours.map((tour) => (
                            <TourCard
                                key={tour.id}
                                {...tour}
                                target="_self"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-500">
                        <img
                            src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
                            alt="No results"
                            className="w-24 h-24 mb-4 opacity-80"
                        />
                        <p className="text-lg font-medium text-zinc-700">
                            No tours found
                        </p>
                        <p className="text-sm text-zinc-500 mt-1">
                            Try selecting another category or reset your filters.
                        </p>
                    </div>
                )}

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
                        // shape="rounded"
                        siblingCount={1}
                        boundaryCount={1}
                    />
                </Stack>
            </div>
        </section>
    );
}
