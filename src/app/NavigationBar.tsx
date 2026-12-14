import { NavLink } from 'react-router';
import { useNavigationQuery } from '@/api/navigation';
import { screenPath } from '@/app/screenPath';

export function NavigationBar() {
  const navigation = useNavigationQuery();

  return (
    <nav className="tabs" aria-label="Screens">
      {navigation.map((screen) => (
        <NavLink key={screen.id} to={screenPath(screen.id)} className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
          {screen.title}
        </NavLink>
      ))}
    </nav>
  );
}
