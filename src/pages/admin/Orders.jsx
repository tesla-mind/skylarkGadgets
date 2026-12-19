const COLUMNS = [
  ["New", "#FB8B04"],
  ["Packing", "#4B7BFF"],
  ["Out for delivery", "#DDF94A"],
];

export default function Orders() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold md:text-3xl">
        Manage <span className="text-[#DDF94A]">orders</span>
      </h1>
      <p className="mt-1 text-sm font-medium text-[#9AA6C4] md:text-[13px]">
        Orders will appear here once checkout is connected.
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {COLUMNS.map(([title, dot]) => (
          <section key={title} className="rounded-3xl border border-[#1E2A45] bg-[#0B1222] p-5">
            <h2 className="flex items-center gap-2.5 text-base font-bold">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: dot }} aria-hidden="true" />
              {title}
            </h2>
            <p className="mt-4 text-sm font-medium text-[#9AA6C4]">No orders yet.</p>
          </section>
        ))}
      </div>
    </div>
  );
}
