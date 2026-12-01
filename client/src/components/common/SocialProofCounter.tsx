import React, { useState, useEffect } from 'react';
import { listingsApi, type PlatformStatsData } from '@/features/listings';
import { Users, BookOpen, IndianRupee, Sparkles } from 'lucide-react';

interface AnimatedCounterProps {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

const AnimatedNumber: React.FC<AnimatedCounterProps> = ({
  end,
  prefix = '',
  suffix = '',
  duration = 1200,
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return (
    <span>
      {prefix}
      {count.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export const SocialProofCounter: React.FC = () => {
  const [stats, setStats] = useState<PlatformStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    listingsApi
      .getStats()
      .then((res) => {
        if (isMounted && res.data) {
          setStats(res.data);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch platform stats:', err);
        // Fallback default stats for initial display
        if (isMounted) {
          setStats({
            totalUsers: 140,
            totalListings: 85,
            totalExchanges: 42,
            estimatedSavings: 38500,
          });
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-100 rounded-2xl border border-slate-200" />
        ))}
      </div>
    );
  }

  const statItems = [
    {
      label: 'Campus Students',
      value: Math.max(stats?.totalUsers || 0, 1),
      suffix: '+',
      icon: Users,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Books Shared',
      value: Math.max(stats?.totalListings || 0, 1),
      suffix: '+',
      icon: BookOpen,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Peer Exchanges',
      value: Math.max(stats?.totalExchanges || 0, 0),
      suffix: '',
      icon: Sparkles,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 border-amber-100',
    },
    {
      label: 'Student Money Saved',
      value: Math.max(stats?.estimatedSavings || 0, 500),
      prefix: '₹',
      suffix: '',
      icon: IndianRupee,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50 border-rose-100',
    },
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 max-w-5xl mx-auto">
        {statItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {item.label}
                </span>
                <div
                  className={`w-8 h-8 rounded-xl ${item.bgColor} border flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}
                >
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
              </div>
              <div className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                <AnimatedNumber
                  end={item.value}
                  prefix={item.prefix}
                  suffix={item.suffix}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
