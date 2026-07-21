import { useState } from 'react';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    emoji: '🏠',
    path: '#dashboard',
  },
  {
    id: 'meetings',
    label: 'Meetings',
    emoji: '📅',
    children: [
      { id: 'my-meetings',       label: 'My Meetings',       path: '#my-meetings' },
      { id: 'upcoming-meetings', label: 'Upcoming Meetings', path: '#upcoming-meetings' },
      { id: 'meeting-calendar',  label: 'Meeting Calendar',  path: '#meeting-calendar' },
      { id: 'meeting-history',   label: 'Meeting History',   path: '#meeting-history' },
    ],
  },
  {
    id: 'agenda',
    label: 'Agenda',
    emoji: '📝',
    children: [
      { id: 'my-agenda',        label: 'My Agenda Items',  path: '#my-agenda' },
      { id: 'submit-agenda',    label: 'Submit Agenda',    path: '#submit-agenda' },
      { id: 'pending-approvals',label: 'Pending Approvals',path: '#pending-approvals' },
      { id: 'agenda-tracker',   label: 'Agenda Tracker',   path: '#agenda-tracker' },
    ],
  },
  {
    id: 'tasks',
    label: 'Tasks',
    emoji: '📌',
    children: [
      { id: 'assigned-tasks', label: 'Assigned Tasks', path: '#assigned-tasks' },
      { id: 'created-tasks',  label: 'Created Tasks',  path: '#created-tasks' },
      { id: 'task-status',    label: 'Task Status',    path: '#task-status' },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    emoji: '🔔',
    path: '#notifications',
  },
  {
    id: 'reports',
    label: 'Reports',
    emoji: '📄',
    path: '#reports',
  },
  {
    id: 'profile',
    label: 'Profile',
    emoji: '👤',
    path: '#profile',
  },
  {
    id: 'settings',
    label: 'Settings',
    emoji: '⚙️',
    path: '#settings',
  },
];

// Chevron icon
function ChevronIcon({ open }) {
  return (
    <svg
      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function Sidebar({ collapsed, onToggle, user }) {
  const [activeItem, setActiveItem] = useState('dashboard');
  const [openGroups, setOpenGroups] = useState({ meetings: true });

  function toggleGroup(id) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleLeafClick(id) {
    setActiveItem(id);
  }

  return (
    <>
      {/* Overlay for mobile */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-20 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen z-30 flex flex-col
          bg-white border-r border-slate-200/80
          shadow-[4px_0_24px_rgba(124,93,250,0.06)]
          transition-all duration-300 ease-in-out
          ${collapsed ? 'w-[68px]' : 'w-[240px]'}
          lg:relative lg:translate-x-0
          ${collapsed ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}
        `}
      >
        {/* ── Brand header ── */}
        <div className={`flex items-center gap-3 px-4 py-4 border-b border-slate-100 ${collapsed ? 'justify-center px-2' : ''}`}>
          <img
            src="/image.png"
            alt="Logo"
            className="h-8 w-8 object-contain flex-shrink-0 rounded"
          />
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7C5DFA] leading-tight truncate">
                MOM Portal
              </p>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase truncate">
                Institutional
              </p>
            </div>
          )}
        </div>

        {/* ── Nav items ── */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 scrollbar-thin">
          {NAV_ITEMS.map((item) => {
            const hasChildren = item.children?.length > 0;
            const isGroupOpen = openGroups[item.id];
            const isActive = activeItem === item.id;

            if (hasChildren) {
              return (
                <div key={item.id}>
                  {/* Group toggle */}
                  <button
                    onClick={() => toggleGroup(item.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                      transition-all duration-150 group
                      ${isGroupOpen
                        ? 'bg-[#7C5DFA]/8 text-[#7C5DFA]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}
                    `}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="text-base flex-shrink-0 leading-none">{item.emoji}</span>
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-[13px] font-semibold tracking-wide truncate">
                          {item.label}
                        </span>
                        <ChevronIcon open={isGroupOpen} />
                      </>
                    )}
                  </button>

                  {/* Children */}
                  {!collapsed && isGroupOpen && (
                    <div className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-[#7C5DFA]/15 pl-3">
                      {item.children.map((child) => {
                        const isChildActive = activeItem === child.id;
                        return (
                          <a
                            key={child.id}
                            href={child.path}
                            onClick={() => handleLeafClick(child.id)}
                            className={`
                              flex items-center gap-2 px-2.5 py-2 rounded-md text-[12.5px] font-medium
                              transition-all duration-150
                              ${isChildActive
                                ? 'bg-[#7C5DFA] text-white shadow-sm shadow-[#7C5DFA]/30'
                                : 'text-slate-500 hover:text-[#7C5DFA] hover:bg-[#7C5DFA]/6'}
                            `}
                          >
                            <span className={`h-1 w-1 rounded-full flex-shrink-0 ${isChildActive ? 'bg-white' : 'bg-slate-300'}`} />
                            {child.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            // Leaf item
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={() => handleLeafClick(item.id)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg
                  transition-all duration-150 group
                  ${isActive
                    ? 'bg-[#7C5DFA] text-white shadow-md shadow-[#7C5DFA]/25'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}
                `}
                title={collapsed ? item.label : undefined}
              >
                <span className="text-base flex-shrink-0 leading-none">{item.emoji}</span>
                {!collapsed && (
                  <span className="text-[13px] font-semibold tracking-wide truncate">
                    {item.label}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {/* ── User profile strip ── */}
        <div className={`border-t border-slate-100 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
          {collapsed ? (
            <div className="h-8 w-8 rounded-full bg-[#7C5DFA] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() ?? 'U'}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-[#7C5DFA] text-white flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-sm">
                {user?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-[12.5px] font-semibold text-slate-700 truncate leading-tight">
                  {user?.name ?? 'User'}
                </p>
                <p className="text-[10.5px] text-slate-400 truncate leading-tight capitalize">
                  {user?.role ?? 'member'}
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
