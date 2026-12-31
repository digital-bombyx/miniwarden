import { useEffect } from "react";

// Local patch: the app is dark only, whatever the account or the system says
export default function useTheme() {
  useEffect(() => {
    document.querySelector("html")?.setAttribute("data-theme", "dark");
  }, []);

  return "dark" as "dark" | "light" | undefined;
}
