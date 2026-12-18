export const CATEGORIES = [
  "UK used phones",
  "Brand new phones",
  "Bluetooth speakers",
  "Mi-Fi devices",
  "Professional headsets",
  "Smartwatches",
  "Airpods and earbuds",
  "Laptops",
  "Charging accessories",
  "Power banks",
];

export const CONDITIONS = ["Brand new", "UK used • Grade A+", "UK used • Clean"];

export const COLORS = ["#1F57F0", "#1B2538", "#9AA3B5", "#C2500F", "#0B7A57"];

export const formatNaira = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");
