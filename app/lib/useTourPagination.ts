import { useSearchParams, type ShouldRevalidateFunction } from "react-router";
import type { TourCardProps } from "~/components/featureCard";

// The loader already returns all tours. Paging only changes the visible slice.
export const revalidateTourList: ShouldRevalidateFunction = ({
    currentUrl, nextUrl, formMethod, defaultShouldRevalidate
}) => {
    if (!formMethod && currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search) {
        return false;
    }
    return defaultShouldRevalidate;
};

export function useTourPagination(tourList: TourCardProps[]) {
    const [searchParams, setSearchParams] = useSearchParams();
    const itemsPerPage = 8;
    const totalPages = Math.max(1, Math.ceil(tourList.length / itemsPerPage));
    const requestedPage = Number(searchParams.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? Math.min(requestedPage, totalPages)
        : 1;

    const paginatedTours = tourList.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
        if (value === page) return;
        const next = new URLSearchParams(searchParams);
        if (value === 1) next.delete("page");
        else next.set("page", String(value));
        setSearchParams(next, { preventScrollReset: true });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return { page, totalPages, paginatedTours, handlePageChange };
}
