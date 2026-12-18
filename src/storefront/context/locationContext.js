import { createContext, useContext } from "react"

export const LocationContext = createContext({ pathname: "/", search: "" })

export function useLocation() {
  return useContext(LocationContext)
}
