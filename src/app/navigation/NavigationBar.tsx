import { NavLink } from "react-router";

import { useNavigationQuery } from "@/app/navigation/navigation";
import { screenPath } from "@/app/navigation/screenPath";

export function NavigationBar() {
  const navigation = useNavigationQuery();

  return (
    <nav className="tabs" aria-label="Screens">
      {navigation.map((screen) => (
        <NavLink
          key={screen.id}
          to={screenPath(screen.id)}
          className={({ isActive }) => (isActive ? "tab active" : "tab")}
        >
          {screen.title}
        </NavLink>
      ))}
    </nav>
  );
}
