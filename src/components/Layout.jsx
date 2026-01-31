import { NavLink, Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-title">База блюд</div>
            <ul className="sidebar-menu">
              <li>
                <NavLink
                  to="/dishes"
                  className={({ isActive }) =>
                    'sidebar-link' + (isActive ? ' active' : '')
                  }
                >
                  Блюда
                </NavLink>
              </li>
            </ul>
          </div>
        </nav>
      </aside>
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}
