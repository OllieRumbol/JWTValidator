import { render } from "@testing-library/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "@/app/router";
import theme from "@/app/theme";

// The simulated browser is always 1024 px wide, so a test cannot make it narrower. Every
// breakpoint here starts above that width, so the site shows its phone layout instead.
const phoneTheme = createTheme({
  ...theme,
  breakpoints: { values: { xs: 0, sm: 1100, md: 1200, lg: 1300, xl: 1400 } },
});

// Renders the whole site at the given address, with the theme that src/main.tsx applies.
// Each call gets its own router, so no test depends on where another one left off.
export function renderRoute(path: string, layout: "wide" | "phone" = "wide") {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <ThemeProvider theme={layout === "phone" ? phoneTheme : theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  return router;
}
