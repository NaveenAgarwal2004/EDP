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

  const filter: Record<string, unknown> = {
    campus: options.campus,
    isDeleted: false,
    status: 'active',
  };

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
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !isNaN(options.minPrice)) {
      priceFilter.$gte = Number(options.minPrice);
    }
    if (options.maxPrice !== undefined && !isNaN(options.maxPrice)) {
      priceFilter.$lte = Number(options.maxPrice);
    }
    filter.price = priceFilter;
  }

  let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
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
    const textFilter: Record<string, unknown> = { ...filter, $text: { $search: queryTerm } };
    const textCount = await Listing.countDocuments(textFilter);

    if (textCount > 0) {
      const textSort = options.sort
        ? sortOptions
        : ({ score: { $meta: 'textScore' }, createdAt: -1 } as unknown as Record<string, 1 | -1>);

      const listings = await Listing.find(textFilter)
        .sort(textSort)
        .skip(skip)
        .limit(limit)
        .populate('lister', 'name campus')
        .lean();

      const totalPages = Math.ceil(textCount / limit);
      return {
        items: listings as unknown as IListing[],
        pagination: {
          total: textCount,
          page,
          limit,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      };
    }

    const escapedQuery = queryTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedQuery, 'i');
    const regexFilter: Record<string, unknown> = {
      ...filter,
      $or: [{ title: regex }, { author: regex }, { isbn: regex }, { courseCode: regex }],
    };

    const total = await Listing.countDocuments(regexFilter);
    const totalPages = Math.ceil(total / limit);
    const listings = await Listing.find(regexFilter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('lister', 'name campus')
      .lean();

    return {
      items: listings as unknown as IListing[],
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

  const total = await Listing.countDocuments(filter);
  const totalPages = Math.ceil(total / limit);
  const listings = await Listing.find(filter)
    .sort(sortOptions)
    .skip(skip)
    .limit(limit)
    .populate('lister', 'name campus')
    .lean();

  return {
    items: listings as unknown as IListing[],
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
