/** Subset of the JSON returned for a Spring Data `Page<T>`. */
export interface IPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  /** Zero-based index of the returned page. */
  number: number;
  size: number;
}
