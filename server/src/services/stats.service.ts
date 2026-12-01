import PlatformStats from '../models/PlatformStats.model';

export type StatField = 'totalUsers' | 'totalListings' | 'totalExchanges';

/**
 * Fetch current platform stats. Creates singleton document if missing.
 */
export const getStats = async (): Promise<{
  totalUsers: number;
  totalListings: number;
  totalExchanges: number;
  estimatedSavings: number;
}> => {
  try {
    let stats = await PlatformStats.findOne();
    if (!stats) {
      stats = await PlatformStats.create({
        totalUsers: 0,
        totalListings: 0,
        totalExchanges: 0,
        estimatedSavings: 0,
      });
    }
    return {
      totalUsers: stats.totalUsers,
      totalListings: stats.totalListings,
      totalExchanges: stats.totalExchanges,
      estimatedSavings: stats.estimatedSavings,
    };
  } catch (error) {
    console.error('Failed to fetch platform stats:', error);
    return {
      totalUsers: 0,
      totalListings: 0,
      totalExchanges: 0,
      estimatedSavings: 0,
    };
  }
};

/**
 * Increment a stat field. Fire-and-forget per RULES.md.
 */
export const increment = (field: StatField, amount = 1): void => {
  PlatformStats.findOneAndUpdate(
    {},
    { $inc: { [field]: amount } },
    { upsert: true, returnDocument: 'after' }
  ).catch((err) => {
    console.error(`Failed to increment platform stat ${field}:`, err.message);
  });
};

/**
 * Increment total savings in INR. Fire-and-forget per RULES.md.
 */
export const incrementSavings = (amount: number): void => {
  if (amount <= 0) return;
  PlatformStats.findOneAndUpdate(
    {},
    { $inc: { estimatedSavings: amount } },
    { upsert: true, returnDocument: 'after' }
  ).catch((err) => {
    console.error('Failed to increment estimatedSavings:', err.message);
  });
};
