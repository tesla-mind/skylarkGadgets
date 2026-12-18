const TITLES = {
  overview: ["Store ", "overview"],
  products: ["Manage ", "gadgets"],
  orders: ["Manage ", "orders"],
};

export default function ViewPlaceholder({ view }) {
  const [first, accent] = TITLES[view] || TITLES.overview;
  return (
    <div>
      <h1 className="text-3xl font-extrabold">
        {first}
        <span className="text-[#DDF94A]">{accent}</span>
      </h1>
      <div className="mt-6 rounded-3xl border border-[#1E2A45] bg-[#111A2E] p-6 text-sm font-medium text-[#9AA6C4]">
        This screen is coming in the next stage.
      </div>
    </div>
  );
}
