import type { CitesInbound, LookupItem, Product, Production, User } from "@/types/domain";

const now = Date.now();

export const mockUser: User = {
  id: "u-001",
  name: "Marco Bellini",
  email: "marco.bellini@mespecta.local",
  role: "Senior Craftsman",
  department: "Leather Goods Production",
};

export const mockProducts: Product[] = [
  { id: "p-bag-01", name: "Milano Structured Bag", category: "Leather bags", imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=240&q=80" },
  { id: "p-belt-01", name: "Classic Edge Belt", category: "Belts", imageUrl: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=240&q=80" },
  { id: "p-wallet-01", name: "Slim Bifold Wallet", category: "Wallets", imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=240&q=80" },
  { id: "p-acc-01", name: "Luggage Tag Set", category: "Leather accessories", imageUrl: "https://images.unsplash.com/photo-1616628188501-d2430b132904?auto=format&fit=crop&w=240&q=80" },
];

export const mockCites: CitesInbound[] = [
  {
    id: "cites-8842",
    citesNumber: "CITES-IT-2026-8842",
    leatherType: "Full grain calf leather",
    species: "Bos taurus",
    quantity: 42,
    source: "Certified EU tannery",
    importDetails: "Inbound lot received with bonded warehouse validation.",
    date: new Date(now - 1000 * 60 * 60 * 27).toISOString(),
  },
  {
    id: "cites-7310",
    citesNumber: "CITES-FR-2026-7310",
    leatherType: "Embossed crocodile leather",
    species: "Crocodylus niloticus",
    quantity: 9,
    source: "Licensed French distributor",
    importDetails: "Traceable luxury leather lot for accessories.",
    date: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
  },
];

export const lookupItems: LookupItem[] = [
  { id: "standard-production", name: "Standard production" },
  { id: "showroom", name: "Showroom" },
  { id: "invoice", name: "Commercial invoice" },
];

export const mockProductions: Production[] = [
  {
    id: "prod-1001",
    product: mockProducts[0],
    craftsmanName: "Marco Bellini",
    status: "active",
    startedAt: new Date(now - 1000 * 60 * 75).toISOString(),
    cites: mockCites[0],
    pauseHistory: [],
    resumeCount: 0,
    notes: "Edge painting in progress.",
  },
  {
    id: "prod-1002",
    product: mockProducts[2],
    craftsmanName: "Elena Rossi",
    status: "paused",
    startedAt: new Date(now - 1000 * 60 * 145).toISOString(),
    cites: mockCites[1],
    pauseHistory: [{ pausedAt: new Date(now - 1000 * 60 * 22).toISOString() }],
    resumeCount: 1,
  },
  {
    id: "prod-1003",
    product: mockProducts[1],
    craftsmanName: "Luca Conti",
    status: "completed",
    startedAt: new Date(now - 1000 * 60 * 240).toISOString(),
    completedAt: new Date(now - 1000 * 60 * 40).toISOString(),
    cites: mockCites[0],
    pauseHistory: [{ pausedAt: new Date(now - 1000 * 60 * 160).toISOString(), resumedAt: new Date(now - 1000 * 60 * 140).toISOString() }],
    resumeCount: 1,
  },
];
