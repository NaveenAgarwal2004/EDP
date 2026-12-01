import Listing, { type IListing } from '../models/Listing.model';

export interface SearchOptions {
  q?: string;
  campus: string;
  courseCode?: string;
  condition?: string;
  type?: string;
  semester?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  items: IListing[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Search and filter listings with compound text search and regex fallback.
 */
export const searchListings = async (options: SearchOptions): Promise<SearchResult> => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 12));
  const skip = (page - 1) * limit;

  // Base scope: campus + active + not deleted
  const filter: Record<string, any> = {
    campus: options.campus,
    isDeleted: false,
    status: 'active',
  };

  // Stacked filters
  if (options.condition) {
    filter.condition = options.condition;
  }

  if (options.type) {
    filter.type = options.type;
  }

  if (options.semester) {
    filter.semester = options.semester;
  }

  if (options.courseCode) {
    const escapedCode = options.courseCode.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.courseCode = { $regex: escapedCode, $options: 'i' };
  }

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    filter.price = {};
    if (options.minPrice !== undefined && !isNaN(options.minPrice)) {
      filter.price.$gte = Number(options.minPrice);
    }
    if (options.maxPrice !== undefined && !isNaN(options.maxPrice)) {
      filter.price.$lte = Number(options.maxPrice);
    }
  }

  // Sort configuration
  let sortOptions: Record<string, any> = { createdAt: -1 };
  if (options.sort === 'price_asc') {
    sortOptions = { price: 1, createdAt: -1 };
  } else if (options.sort === 'price_desc') {
    sortOptions = { price: -1, createdAt: -1 };
  } else if (options.sort === 'expiring_soon') {
    sortOptions = { expiresAt: 1 };
  } else if (options.sort === 'newest') {
    sortOptions = { createdAt: -1 };
  }

  const queryTerm = options.q ? options.q.trim() : '';

  if (queryTerm) {
    // 1. Primary: Text index search
    const textFilter = { ...filter, $text: { $search: queryTerm } };
    const textCount = await Listing.countDocuments(textFilter);

    if (textCount > 0) {
      const textSort = options.sort
        ? sortOptions
        : { score: { $meta: 'textScore' }, createdAt: -1 };

      const listings = await Listing.find(textFilter)
        .sort(textSort)
        .skip(skip)
        .limit(limit)
        .populate('lister', 'name campus');

      return {
        items: listings,
        pagination: {
          total: textCount,
          page,
          limit,
          totalPages: Math.ceil(textCount / limit),
          hasNext: page < Math.ceil(textCount / limit),
          hasPrev: page > 1,
        },
      };
    }

    // 2. Fallback: $or regex matching for partial words, prefixes, abbreviations
    const escapedQuery = queryTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedQuery, 'i');

    const regexFilter = {
      ...filter,
      $or: [
        { title: regex },
        { author: regex },
        { isbn: regex },
        { courseCode: regex },
      ],
    };

    const total = await Listing.countDocuments(regexFilter);
    const totalPages = Math.ceil(total / limit);
    const listings = await Listing.find(regexFilter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('lister', 'name campus');

    return {
      items: listings,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  // Standard non-search filter query
  const total = await Listing.countDocuments(filter);
  const totalPages = Math.ceil(total / limit);
  const listings = await Listing.find(filter)
    .sort(sortOptions)
    .skip(skip)
    .limit(limit)
    .populate('lister', 'name campus');

  return {
    items: listings,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};
