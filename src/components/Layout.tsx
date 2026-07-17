import { Outlet, NavLink, useLocation } from "react-router-dom";
import { MapPin, Clock } from "lucide-react";

const tabs = [
  { to: "/map", label: "美食地图", icon: MapPin },
  { to: "/timeline", label: "美食时光", icon: Clock },
];

export default function Layout() {
  const location = useLocation();
  const showTabs = tabs.some((t) => t.to === location.pathname);

  return (
    <div className="app-container">
      <div
        className="page-content"
        style={{ paddingBottom: showTabs ? undefined : 0 }}
      >
        <Outlet />
      </div>
      {showTabs && (
        <nav className="tab-bar">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `tab-item${isActive ? " active" : ""}`
              }
            >
              <Icon size={22} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
