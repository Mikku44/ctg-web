import Fuse from "fuse.js";
import { findTourProvinces, normalizeTourTerms } from "./tourKeywords";
import type { TourCardProps } from "~/components/featureCard";

export function createTourSearch(tours: TourCardProps[]) {
  // Keep original card data for display and only normalize the searchable fields.
  const records = tours.map(tour => {
    const title = normalizeTourTerms(tour.title ?? "");
    const location = normalizeTourTerms(tour.place_location ?? "");
    const description = normalizeTourTerms(tour.description ?? "");
    const itinerary = (tour.itinerary ?? []).map(normalizeTourTerms);
    return {
      tid: tour.tid,
      title,
      place_location: location,
      provinces: findTourProvinces([title, location, description, ...itinerary]),
      tourType: normalizeTourTerms(tour.tourType ?? ""),
      description,
      itinerary,
      price: tour.price,
    };
  });
  const index = new Fuse(records, {
    useTokenSearch: true,
    tokenMatch: "all",
    ignoreLocation: true,
    threshold: 0.28,
    keys: [
      { name: "tid", weight: 5 },
      { name: "title", weight: 4 },
      { name: "place_location", weight: 3 },
      { name: "provinces", weight: 2 },
      { name: "tourType", weight: 2 },
      { name: "itinerary", weight: 1 },
      { name: "description", weight: 1 },
      { name: "price", weight: 1 },
    ],
  });

  return (query: string) => {
    const term = normalizeTourTerms(query).replace(/(\d),(?=\d{3}\b)/g, "$1");
    if (!term) return [];
    // Do not let fuzzy matching substitute a different price or tour number.
    const numbers = term.match(/\d+/g);
    return index.search(term)
      .map(({ refIndex }) => tours[refIndex])
      .filter(tour => !numbers || numbers.every(number =>
        [tour.tid, tour.title, tour.place_location, tour.tourType, tour.price,
          tour.description, ...(tour.itinerary ?? [])]
          .some(value => String(value ?? "").includes(number))
      ));
  };
}
