import ListView from "./ListView.jsx";
import GridView from "./GridView.jsx";
import CardsView from "./CardsView.jsx";

const Svg = ({ children }) => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;

// To add a view: create a component with props { slots, ctx, sel, setSel } and register it here.
// The first entry is the default for new users.
export const VIEWS = {
  list: { label: "List", Component: ListView, Icon: () => <Svg><path d="M3 5h14M3 10h14M3 15h14" /></Svg> },
  grid: { label: "Grid", Component: GridView, Icon: () => <Svg><rect x="3" y="3" width="5.5" height="5.5" rx="1" /><rect x="11.5" y="3" width="5.5" height="5.5" rx="1" /><rect x="3" y="11.5" width="5.5" height="5.5" rx="1" /><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" /></Svg> },
  cards: { label: "Cards", Component: CardsView, Icon: () => <Svg><rect x="3" y="3.5" width="14" height="5.5" rx="1.5" /><rect x="3" y="11" width="14" height="5.5" rx="1.5" /></Svg> },
};
