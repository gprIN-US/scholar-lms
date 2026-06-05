import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import { BookOpen, LayoutDashboard, LogOut, GraduationCap, Plus, Library, Bell } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { coursesAPI } from '../../api/client';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const isInstructor = user?.role === 'instructor';

  const { data: requests = [] } = useQuery({
    queryKey: ['enrollmentRequests'],
    queryFn: async () => {
      const res = await coursesAPI.getMyRequests();
      return res.data;
    },
    enabled: isInstructor,
    refetchInterval: 30000,
  });

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      <aside className="w-64 flex-shrink-0 flex flex-col border-r"
        style={{ background: '#1a1915', borderColor: '#2d2b24', position: 'sticky', top: 0, height: '100vh' }}>
        <div className="px-6 py-6 border-b" style={{ borderColor: '#2d2b24' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#d97706' }}>
              <GraduationCap size={18} color="white" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-none" style={{ fontFamily: 'Playfair Display, serif', color: '#f4f3f0' }}>Scholar</h1>
              <p className="text-xs mt-0.5" style={{ color: '#8f8a7b' }}>{isInstructor ? 'Instructor Portal' : 'Student Portal'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavItem to="/dashboard" icon={<LayoutDashboard size={16} />} label="Dashboard" />
          {isInstructor ? (
            <>
              <NavItem to="/courses" icon={<BookOpen size={16} />} label="My Courses" />
              <NavItem to="/courses/new" icon={<Plus size={16} />} label="New Course" />
              <NavItem to="/requests" icon={
                <div className="relative">
                  <Bell size={16} />
                  {pendingCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold"
                      style={{ background: '#e11d48', color: 'white', fontSize: '10px' }}>
                      {pendingCount}
                    </span>
                  )}
                </div>
              } label={`Requests${pendingCount > 0 ? ' (' + pendingCount + ')' : ''}`} />
            </>
          ) : (
            <>
              <NavItem to="/courses" icon={<BookOpen size={16} />} label="Browse Courses" />
              <NavItem to="/my-courses" icon={<Library size={16} />} label="My Courses" />
            </>
          )}
        </nav>

        <div className="px-3 py-4 border-t" style={{ borderColor: '#2d2b24' }}>
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-2" style={{ background: '#252318' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
              style={{ background: '#d97706', color: 'white' }}>
              {user?.first_name?.[0] || user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate" style={{ color: '#f4f3f0' }}>
                {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}
              </p>
              <p className="text-xs truncate capitalize" style={{ color: '#d97706' }}>{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors"
            style={{ color: '#8f8a7b' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#252318'; e.currentTarget.style.color = '#f4f3f0'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8f8a7b'; }}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0"><Outlet /></main>
    </div>
  );
}

function NavItem({ to, icon, label }) {
  return (
    <NavLink to={to}
      className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${isActive ? 'active-nav' : ''}`}
      style={({ isActive }) => ({ background: isActive ? '#d97706' : 'transparent', color: isActive ? 'white' : '#8f8a7b' })}
      onMouseEnter={(e) => { if (!e.currentTarget.style.background.includes('d97706')) { e.currentTarget.style.background = '#252318'; e.currentTarget.style.color = '#f4f3f0'; } }}
      onMouseLeave={(e) => { if (!e.currentTarget.style.background.includes('d97706')) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8f8a7b'; } }}>
      {icon}{label}
    </NavLink>
  );
}
