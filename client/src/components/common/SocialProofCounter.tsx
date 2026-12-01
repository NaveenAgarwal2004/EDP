import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '@/features/listings';
import { Users, BookOpen, IndianRupee, Sparkles } from 'lucide-react';
import { ErrorMessage } from './ErrorMessage';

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
  duration = 900,
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (end <= 0) {
      return;
    }
    let frameId = 0;
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * end));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };
    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [end, duration]);

  const displayed = end <= 0 ? 0 : count;

  return (
    <span>
      {prefix}
      {displayed.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export const SocialProofCounter: React.FC = () => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: () => listingsApi.getStats(),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-100 rounded-2xl border border-slate-200" />
        ))}
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="max-w-xl mx-auto">
        <ErrorMessage
          compact
          message="Live platform metrics are temporarily unavailable."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const stats = data.data;

  const statItems = [
    {
      label: 'Verified Students',
      value: stats.totalUsers || 0,
      suffix: '',
      icon: Users,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Books Listed',
      value: stats.totalListings || 0,
      suffix: '',
      icon: BookOpen,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Reported Exchanges',
      value: stats.totalExchanges || 0,
      suffix: '',
      icon: Sparkles,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 border-amber-100',
    },
    {
      label: 'Recorded Book Value',
      value: stats.estimatedSavings || 0,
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
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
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
