const StatsCards = ({ stats }) => {
  if (!stats) return null;

  const {
    totalApplications = 0,
    activeApplications = 0,
    statusBreakdown = {},
    responseRate = 0,
  } = stats;

  const cards = [
    {
      title: 'Total Applications',
      value: totalApplications,
      sublabel: 'All recorded roles',
      accent: 'text-slate-900 dark:text-slate-50',
    },
    {
      title: 'Active Pipeline',
      value: activeApplications,
      sublabel: 'In-progress applications',
      accent: 'text-blue-700 dark:text-blue-400',
    },
    {
      title: 'Interviews',
      value: statusBreakdown.Interviewing || 0,
      sublabel: 'Currently interviewing',
      accent: 'text-amber-700 dark:text-amber-400',
    },
    {
      title: 'Offers',
      value: statusBreakdown.Offer || 0,
      sublabel: 'Received offers',
      accent: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      title: 'Response Rate',
      value: `${responseRate}%`,
      sublabel: 'Progressed beyond applied',
      accent: 'text-slate-900 dark:text-slate-50',
    },
  ];

  return (
    <section aria-label="Pipeline key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between transition-colors"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.title}</p>
          <p className={`mt-2 text-3xl font-bold font-mono tabular-nums tracking-tight ${card.accent}`}>
            {card.value}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate">{card.sublabel}</p>
        </div>
      ))}
    </section>
  );
};

export default StatsCards;