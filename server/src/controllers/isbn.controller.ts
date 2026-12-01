import { Request, Response } from 'express';
import { fetchByISBN } from '../services/openLibrary.service';
import { apiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/ApiError';

/**
 * GET /api/v1/isbn/:isbn
 * Fetch book title, author, cover, and year from Open Library.
 */
export const getBookByIsbn = async (req: Request, res: Response): Promise<void> => {
  const isbn = req.params.isbn as string;

  if (!isbn) {
    throw new ApiError(400, 'ISBN parameter is required');
  }

  const bookData = await fetchByISBN(isbn);

  if (!bookData) {
    res.status(404).json(
      apiResponse(
        false,
        'Book details not found for this ISBN. You can enter the book title and author manually.',
        null
      )
    );
    return;
  }

  res.status(200).json(apiResponse(true, 'Book details retrieved successfully', bookData));
};
