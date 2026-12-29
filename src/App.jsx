import AppRoutes from "./routes.jsx"
import { useTheme } from "./hooks/useTheme.js"

export default function App() {
  useTheme()
  return <AppRoutes />
}
