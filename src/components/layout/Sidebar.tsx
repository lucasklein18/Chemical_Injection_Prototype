import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Droplets,
  Link2,
  BarChart3,
  Settings,
  Cylinder,
  ChevronDown,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../app/AppContext';

export function Sidebar() {
  const { canAccessAdmin } = useApp();
  const location = useLocation();
  const onEquipment = location.pathname.startsWith('/equipment');
  const [equipmentOpen, setEquipmentOpen] = useState(onEquipment);

  useEffect(() => {
    if (onEquipment) setEquipmentOpen(true);
  }, [onEquipment]);

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-brand">
        <h1>ChemInject Ops</h1>
        <p>Equipment Management Prototype</p>
      </div>
      <nav className="sidebar-nav">
        {!canAccessAdmin ? (
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <LayoutDashboard size={16} aria-hidden />
            Dashboard
          </NavLink>
        ) : null}
        <NavLink
          to="/sites"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <MapPin size={16} aria-hidden />
          Sites
        </NavLink>
        <NavLink
          to="/associations"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <Link2 size={16} aria-hidden />
          Associations map
        </NavLink>
        <NavLink
          to="/analytics"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <BarChart3 size={16} aria-hidden />
          Analytics
        </NavLink>
        {canAccessAdmin ? (
          <NavLink
            to="/administration"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Settings size={16} aria-hidden />
            Administration
          </NavLink>
        ) : null}

        <div className="nav-collapsible">
          <button
            type="button"
            className={`nav-link nav-collapse-toggle${onEquipment ? ' section-active' : ''}`}
            aria-expanded={equipmentOpen}
            onClick={() => setEquipmentOpen((open) => !open)}
          >
            <Wrench size={16} aria-hidden />
            <span className="nav-collapse-label">Equipment</span>
            <ChevronDown
              size={16}
              aria-hidden
              className={`nav-chevron${equipmentOpen ? ' open' : ''}`}
            />
          </button>
          {equipmentOpen ? (
            <div className="nav-sub" role="group" aria-label="Equipment">
              <NavLink
                to="/equipment/tanks"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Cylinder size={16} aria-hidden />
                Tanks
              </NavLink>
              <NavLink
                to="/equipment/wells"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Droplets size={16} aria-hidden />
                Wells
              </NavLink>
            </div>
          ) : null}
        </div>
      </nav>
    </aside>
  );
}
