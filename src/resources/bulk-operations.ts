// File generated from our OpenAPI spec by Scalar. See README.md for details.

import { APIResource } from '../resource';
import { APIPromise } from '../api-promise';
import type { RequestOptions } from '../internal/request-options';
import { buildHeaders } from '../internal/headers';
import { multipartFormRequestOptions } from '../internal/uploads';
import { path as __scalarPath } from '../internal/utils/path';
import type * as OffersAPI from './offers';
import type * as PricingAPI from './pricing';
import type * as LinesAPI from './lines';

export class BulkOperations extends APIResource {
  /**
   * Imports inventory lines from a file. Send the request as `multipart/form-data` with the file in the `file` field and its content type — `text/csv`, `application/json`, or `application/gzip`; `mode` and `format` are sent as plain form fields alongside it. Files up to 256 MB are accepted; larger uploads are rejected with `PAYLOAD_TOO_LARGE`, other content types with `UNSUPPORTED_CONTENT_TYPE`. When the file is gzip-compressed, `format` must say whether it holds `json` or `csv`.
   *
   * The import runs in the background: this call returns a job right away, and you poll `GET /v1/inventory/bulk/jobs/{jobId}` for progress and results. Files produced by `POST /v1/inventory/bulk/export` use the same layout, so an export can be edited and imported back unchanged.
   *
   * ## File contents
   *
   * A JSON file is a top-level array of row objects. A CSV file starts with a header row; columns are matched by name, in any order, and columns a row doesn't need can be left out entirely. Unknown columns are ignored. The full column set:
   *
   * `productId,cardmarketId,tcgplayerId,finish,condition,gradedGrade,gradedCertification,gradedGradingService,language,quantity,customId,comment,notes,location,tags,listingPrice,listingCurrency`
   *
   * In JSON, the three `graded*` columns are a single `graded` object with `grade`, `certification`, and `gradingService` fields, `tags` is an array of names, and omitted fields are left out of the row object. In CSV, `tags` is a single cell of comma-separated names (`Trade binder, Graded pile`). Files may be gzip-compressed. A file can hold up to 5,000,000 rows and 256 MB of data (after decompression).
   *
   * Each row describes one inventory line:
   *
   * - `productId` — the catalogue product's numeric id, from `GET /v1/products`. Required unless you supply a `cardmarketId` or `tcgplayerId`.
   * - `cardmarketId`, `tcgplayerId` — a Cardmarket or TCGplayer product id, resolved to the catalogue product when `productId` is absent. When a row has both a `productId` and a marketplace id, the `productId` wins. A marketplace id that matches no product fails that row with `PRODUCT_NOT_FOUND`.
   * - `finish` — the card's finish, e.g. `Standard`, `Foil`, `Reverse Holo`. Required.
   * - `condition` — `NM` (Near Mint), `LP` (Lightly Played), `MP` (Moderately Played), `HP` (Heavily Played), or `DMG` (Damaged). Required for raw cards; leave empty for graded cards.
   * - `gradedGrade`, `gradedCertification`, `gradedGradingService` — grading details for graded cards. A graded card needs `gradedGrade` and `gradedGradingService`; `gradedCertification` may be left empty when you do not have the certification number. Leave all three empty for raw cards.
   * - `language` — the card's language as a two-letter code, e.g. `en`. Required.
   * - `quantity` — the line's total quantity, a whole number of 0 or more. Required. This is an absolute count, not an increment: a row that matches an existing line by `customId` sets that line to this quantity.
   * - `customId` — your own stable identifier for the line, unique across your live lines.
   * - `comment` — free-text note for the line, shown to buyers on your Marketplace listing.
   * - `notes` — private note for the line, visible only to you.
   * - `location` — the name of a location to put the line in. Must match one of your existing locations (see `GET /v1/inventory/locations`); an unknown name fails that row with `LOCATION_NOT_FOUND`.
   * - `tags` — the names of tags to attach to the line. Each must match one of your existing tags (see `GET /v1/inventory/tags`); an unknown name fails that row with `TAG_NOT_FOUND`.
   * - `listingPrice`, `listingCurrency` — publish the line to the Marketplace at this per-card price, in decimal major units (`19.99`). Either both or neither.
   *
   * ## How rows apply
   *
   * Rows carrying a `customId` that matches one of your live lines update that line to the row's state — quantity, attributes, and listing. Fields the row leaves empty (`comment`, `notes`, `location`, `tags`, the listing pair) keep the line's current value. Rows whose `customId` matches nothing create a new line. `tags` and `location` are referenced by name and must already exist; importing does not create labels.
   *
   * Rows without a `customId` are additive: the quantity merges into an existing line with the same product, finish, condition, language, grading, listing price, `comment`, `location`, and `tags`, or creates one. A row that leaves `tags` empty merges into such a line whatever its tags, and the line keeps them. Lines with `uniqueKinds` are never merged into.
   *
   * With `mode: "replace"`, every live line the file does not mention is set to a quantity of zero after all rows are applied. Lines with `uniqueKinds` stay as they are: files can't describe them.
   *
   * A row that fails — unknown product, invalid value — does not stop the import. Failed rows are collected into a JSON error report, linked from the job's `errorReportUrl` when it completes.
   *
   * Send an `Idempotency-Key` header to make retries safe: the same key returns the same response for 24 hours.
   *
   * Requires the `inventory:write` scope.
   *
   * @param {BulkOperationImportParams} body - The request body to send.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationImportResponse>} Import job accepted and queued.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.import({
   *   file: '',
   *   mode: 'upsert',
   * });
   * ```
   */
  import(body: BulkOperationImportParams, options?: RequestOptions): APIPromise<BulkOperationImportResponse> {
    return this._client.post(
      '/inventory/bulk/import',
      multipartFormRequestOptions({ body, ...options }, this._client),
    );
  }

  /**
   * Imports a Cardmarket "Export Own Stock" file as-is — send the file you downloaded from Cardmarket, no reformatting. Send it as `multipart/form-data` with the file in the `file` field and `mode` as a plain form field.
   *
   * Each row is matched to a CardNexus product by its `idProduct`. The `idArticle` becomes the line's `customId`, the foil / reverse-holo flags set the finish, and the price is kept in EUR. Cardmarket's seven conditions map onto the five CardNexus conditions: `MT` and `NM` → `NM`, `EX` and `LP` → `LP`, `GD` → `MP`, `PL` → `HP`, `PO` → `DMG`.
   *
   * The file's structure is checked right away: a file that can't be read as a Cardmarket export comes back with `UNPROCESSABLE_FILE`. Once accepted, the import runs in the background — this call returns a job, and you poll `GET /v1/inventory/bulk/jobs/{jobId}` for progress. A row whose `idProduct` matches no product fails with `PRODUCT_NOT_FOUND` in the error report; the rest still import.
   *
   * Send an `Idempotency-Key` header to make retries safe. Requires the `inventory:write` scope.
   *
   * @param {BulkOperationImportCardmarketParams} body - The request body to send.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationImportCardmarketResponse>} Import job accepted and queued.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.importCardmarket({
   *   file: '',
   *   mode: 'upsert',
   * });
   * ```
   */
  importCardmarket(
    body: BulkOperationImportCardmarketParams,
    options?: RequestOptions,
  ): APIPromise<BulkOperationImportCardmarketResponse> {
    return this._client.post(
      '/inventory/bulk/import/cardmarket',
      multipartFormRequestOptions({ body, ...options }, this._client),
    );
  }

  /**
   * Imports a TCGplayer seller CSV (the Mass Update / Pricing export) as-is. Send it as `multipart/form-data` with the file in the `file` field and `mode` as a plain form field.
   *
   * Each row is matched to a CardNexus product by its game (`Product Line`), set (`Set Name`), and collector number (`Number`). The `TCGplayer Id` column is a SKU rather than a product id, so it is kept as the line's `customId` and not used for matching. The ` Foil` suffix on the condition sets the finish, conditions map one-to-one, and the price is kept in USD.
   *
   * The file's structure is checked right away: a file that can't be read as a TCGplayer export comes back with `UNPROCESSABLE_FILE`. Once accepted, the import runs in the background — this call returns a job, and you poll `GET /v1/inventory/bulk/jobs/{jobId}`. A row that matches no product, or matches more than one, fails with `PRODUCT_NOT_FOUND` in the error report; the rest still import.
   *
   * Send an `Idempotency-Key` header to make retries safe. Requires the `inventory:write` scope.
   *
   * @param {BulkOperationImportTcgplayerParams} body - The request body to send.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationImportTcgplayerResponse>} Import job accepted and queued.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.importTcgplayer({
   *   file: '',
   *   mode: 'upsert',
   * });
   * ```
   */
  importTcgplayer(
    body: BulkOperationImportTcgplayerParams,
    options?: RequestOptions,
  ): APIPromise<BulkOperationImportTcgplayerResponse> {
    return this._client.post(
      '/inventory/bulk/import/tcgplayer',
      multipartFormRequestOptions({ body, ...options }, this._client),
    );
  }

  /**
   * Imports a TCG Power Tools CSV export as-is. Send it as `multipart/form-data` with the file in the `file` field and `mode` as a plain form field.
   *
   * Each row is matched to a CardNexus product by its `cardmarketId` (or `tcgplayerId` when present). The `isFoil` flag sets the finish, the price is kept in EUR, and the condition codes map the same way as Cardmarket: `MT` and `NM` → `NM`, `EX` and `LP` → `LP`, `GD` → `MP`, `PL` → `HP`, `PO` → `DMG`.
   *
   * The file's structure is checked right away: a file that can't be read as a TCG Power Tools export comes back with `UNPROCESSABLE_FILE`. Once accepted, the import runs in the background — this call returns a job, and you poll `GET /v1/inventory/bulk/jobs/{jobId}`. A row whose id matches no product fails with `PRODUCT_NOT_FOUND` in the error report; the rest still import.
   *
   * Send an `Idempotency-Key` header to make retries safe. Requires the `inventory:write` scope.
   *
   * @param {BulkOperationImportTcgPowerToolsParams} body - The request body to send.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationImportTcgPowerToolsResponse>} Import job accepted and queued.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.importTcgPowerTools({
   *   file: '',
   *   mode: 'upsert',
   * });
   * ```
   */
  importTcgPowerTools(
    body: BulkOperationImportTcgPowerToolsParams,
    options?: RequestOptions,
  ): APIPromise<BulkOperationImportTcgPowerToolsResponse> {
    return this._client.post(
      '/inventory/bulk/import/tcgpowertools',
      multipartFormRequestOptions({ body, ...options }, this._client),
    );
  }

  /**
   * Exports your inventory lines to a gzip-compressed file. The export runs in the background: this call returns a job right away, and you poll `GET /v1/inventory/bulk/jobs/{jobId}` until `status` is `completed` and `downloadUrl` carries the link to the file. The file is kept for 7 days (the job's `expiresAt`).
   *
   * Exported files use the exact row layout `POST /v1/inventory/bulk/import` accepts — column set, condition values, prices in decimal major units — so a file can be exported, edited, and imported back. Each line's `comment`, `notes`, `location`, and `tags` are included; `location` is the location name and `tags` is a comma-separated list of names in CSV (an array in JSON). Each row's `productId` is the catalogue product's numeric id, as returned by `GET /v1/products`. Rows also carry informational columns next to `productId`: `name`, `expansion`, `url`, `game`, `printNumber`, `rarity`, and the finish-matched `cardmarketId` and `tcgplayerId` (the Cardmarket / TCGplayer product id for this line's own finish). These are ignored on import.
   *
   * Pass `filters` to export a subset — the same filters `POST /v1/inventory/search` accepts, so a search can be turned into an export unchanged. Export a single location with `{ "location": { "op": "or", "values": ["Store A"] } }`, or every untagged line with `{ "tags": { "op": "or", "values": [null] } }`. Filtered exports match lines the same way the search endpoint does, so the selection can lag your latest changes by a few seconds; exports without `filters` always reflect your latest changes.
   *
   * Starting an export counts against the `inventory-export` rate limit: 1 request every 10 minutes.
   *
   * Send an `Idempotency-Key` header to make retries safe: the same key returns the same response for 24 hours.
   *
   * Requires the `inventory:read` scope.
   *
   * @param {BulkOperationExportParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationExportResponse>} Export job accepted and queued.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.export({
   *   format: 'json',
   * });
   * ```
   */
  export(
    params: BulkOperationExportParams,
    options?: RequestOptions,
  ): APIPromise<BulkOperationExportResponse> {
    const { 'Accept-Language': acceptLanguage, ...body } = params;
    return this._client.post('/inventory/bulk/export', {
      body,
      ...options,
      headers: buildHeaders([
        { ...(acceptLanguage !== undefined ? { 'Accept-Language': acceptLanguage } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Changes up to 200 inventory lines in one call, without a file round-trip. Each item names one line — by `inventoryId` or by `customId` — and carries the changes to apply: quantity, condition, language, finish, comment, notes, location, tags, or listing. Send only the fields you want to change. Each line can appear in only one item per call; further items naming the same line are rejected with `INVALID_ITEM`. The same change rules as `PATCH /v1/inventory/{inventoryId}` apply, including `count` splits, merging into an identical line, the `location` name (or `null` to clear), and the `tags` `{"set"|"add"|"remove"}` change. `location` and `tags` names must already exist, or the item is rejected with `LOCATION_NOT_FOUND` or `TAG_NOT_FOUND`.
   *
   * `listing` sets the per-card price: it puts a line up for sale, or changes the price of a line that is already for sale. `listing: null` takes the line off sale. The price must be in your seller currency, or the item is rejected with `CURRENCY_MISMATCH`. Putting a line up for sale is rejected with `SELLER_ACCOUNT_NOT_ACTIVE` when your seller account is suspended or banned; vacation mode does not block it.
   *
   * Items are checked one by one. Items that fail — unknown line, quantity underflow, invalid `count` — come back in `results` with `status: "error"` and do not block the rest. All items that pass are applied together: either every one of them takes effect, or — when they collide with each other or with another of your lines — none do and the call fails with `CONFLICT`.
   *
   * Send an `Idempotency-Key` header to make retries safe: the same key returns the same response for 24 hours.
   *
   * Requires the `inventory:write` scope.
   *
   * @param {BulkOperationUpdateParams} body - The request body to send.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationUpdateResponse>} Items processed. Check each entry in `results` for its outcome.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.update({
   *   items: [{}],
   * });
   * ```
   */
  update(body: BulkOperationUpdateParams, options?: RequestOptions): APIPromise<BulkOperationUpdateResponse> {
    return this._client.post('/inventory/bulk/update', { body, ...options });
  }

  /**
   * Returns the current state of one of your bulk import or export jobs — status, row counts, progress, and, once the job has completed, the download links.
   *
   * `downloadUrl` (exports) and `errorReportUrl` (imports with failed rows) are temporary links: each one stops working 15 minutes after this response. Fetch the job again for fresh links. The files themselves are kept until the job's `expiresAt`, 7 days after completion.
   *
   * Requires the `inventory:read` scope.
   *
   * @param {string} jobID - The job's identifier, returned by `POST /v1/inventory/bulk/import` or `POST /v1/inventory/bulk/export`. Path parameter.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<BulkOperationRetrieveJobResponse>} Bulk job returned.
   *
   * @example
   * ```ts
   * const bulkOperation = await client.bulkOperations.retrieveJob('jobId');
   * ```
   */
  retrieveJob(jobID: string, options?: RequestOptions): APIPromise<BulkOperationRetrieveJobResponse> {
    return this._client.get(__scalarPath`/inventory/bulk/jobs/${jobID}`, options);
  }
}

export interface InventoryLabelFilter {
  /**
   * `or` matches lines carrying any of the values; `and` requires all of them.
   */
  op: 'and' | 'or';
  /**
   * Label names, matched case-insensitively with surrounding spaces ignored. Pass `null` as a value to match lines that have no label of this kind.
   * @minItems 1
   * @maxItems 50
   */
  values: Array<string | null>;
}

/**
 * Free-text note attached to this inventory line. Buyers see it when they view your listing.
 */
export type InventoryComment = string;

export interface BulkOperationImportParams {
  /**
   * The bulk inventory file — JSON or CSV, optionally gzip-compressed, up to 256 MB. Send it with its content type: `text/csv`, `application/json`, or `application/gzip`.
   */
  file: string;
  /**
   * `upsert` (the default) applies the file's rows on top of your current inventory. `replace` additionally sets every line the file does not mention to a quantity of zero — the file becomes your full inventory, apart from lines with `uniqueKinds`, which files can't describe and which stay as they are.
   * @default upsert
   */
  mode?: 'upsert' | 'replace';
  /**
   * How to read the file: `json` or `csv`. May be omitted when the file's content type is `text/csv` or `application/json` — the format then follows from the content type. Required when the file is gzip-compressed.
   */
  format?: 'json' | 'csv';
}

export interface BulkOperationImportResponse {
  /**
   * The import job, queued for processing. Poll `GET /v1/inventory/bulk/jobs/{jobId}` with its `id`.
   */
  job: BulkOperationImportResponse.Job;
}

export namespace BulkOperationImportResponse {
  export interface Job {
    /**
     * The job's identifier. Pass it to `GET /v1/inventory/bulk/jobs/{jobId}` to poll for progress and results.
     */
    id: string;
    /**
     * Whether this job is an `import`, an `export` or a bulk `edit` started with `POST /v1/inventory/bulk/edit/apply`.
     */
    kind: 'import' | 'export' | 'edit';
    /**
     * Where the job stands: `pending` (queued, not started), `processing` (running), `completed` (finished — results are ready), or `failed` (stopped before finishing; see `errorMessage`).
     */
    status: 'pending' | 'processing' | 'completed' | 'failed';
    /**
     * The file format the job reads or writes: `json` or `csv`. `null` on bulk edit jobs, which use no file.
     */
    format: 'json' | 'csv' | null;
    /**
     * Import jobs: `upsert` or `replace`. `null` on export and bulk edit jobs.
     */
    mode: 'upsert' | 'replace' | null;
    /**
     * Row tallies, updated while the job runs. `null` until processing starts.
     */
    counts: Job.Counts | null;
    /**
     * How far along the job is, from 0 to 100.
     * @minimum 0
     * @maximum 100
     */
    progress: number | null;
    /**
     * Why the job failed, when `status` is `failed`. `null` otherwise. Individual row failures do not fail the job — they go to the error report instead.
     */
    errorMessage: string | null;
    /**
     * Export jobs: a temporary link to the generated file once the job completes. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` until then, and always `null` on import jobs.
     */
    downloadUrl: string | null;
    /**
     * Import and bulk edit jobs: a temporary link to a JSON report listing every failed row (`row` index, `code`, `message`; bulk edits also name the `inventoryId`) once the job completes with failures. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` when every row succeeded.
     */
    errorReportUrl: string | null;
    /**
     * When the job's files (export file, error report) are deleted — 7 days after completion. `null` while the job is still running.
     * @format date-time
     */
    expiresAt: OffersAPI.DateString | null;
    /**
     * When the job was created.
     * @format date-time
     */
    createdAt: string;
  }

  export namespace Job {
    export interface Counts {
      /**
       * How many rows the job covers. For a bulk edit, the number of lines the confirmed preview matched.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      total: number;
      /**
       * How many rows were processed successfully so far.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      succeeded: number;
      /**
       * How many rows failed so far. Failed import rows are listed in the error report at `errorReportUrl`.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      failed: number;
      /**
       * Bulk edits only: lines left unchanged because they were sold, removed or changed after the preview, could not take the change, or already had the new value. `succeeded + failed + skipped` equals `total` once the job completes. Absent on imports and exports.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      skipped?: number;
    }
  }
}

export interface BulkOperationImportCardmarketParams {
  /**
   * The marketplace's own export file, unchanged. CSV, optionally gzip-compressed, up to 256 MB.
   */
  file: string;
  /**
   * `upsert` (the default) applies the file's rows on top of your current inventory. `replace` additionally sets every line the file does not mention to a quantity of zero.
   * @default upsert
   */
  mode?: 'upsert' | 'replace';
}

export interface BulkOperationImportCardmarketResponse {
  /**
   * The import job, queued for processing. Poll `GET /v1/inventory/bulk/jobs/{jobId}` with its `id`.
   */
  job: BulkOperationImportCardmarketResponse.Job;
}

export namespace BulkOperationImportCardmarketResponse {
  export interface Job {
    /**
     * The job's identifier. Pass it to `GET /v1/inventory/bulk/jobs/{jobId}` to poll for progress and results.
     */
    id: string;
    /**
     * Whether this job is an `import`, an `export` or a bulk `edit` started with `POST /v1/inventory/bulk/edit/apply`.
     */
    kind: 'import' | 'export' | 'edit';
    /**
     * Where the job stands: `pending` (queued, not started), `processing` (running), `completed` (finished — results are ready), or `failed` (stopped before finishing; see `errorMessage`).
     */
    status: 'pending' | 'processing' | 'completed' | 'failed';
    /**
     * The file format the job reads or writes: `json` or `csv`. `null` on bulk edit jobs, which use no file.
     */
    format: 'json' | 'csv' | null;
    /**
     * Import jobs: `upsert` or `replace`. `null` on export and bulk edit jobs.
     */
    mode: 'upsert' | 'replace' | null;
    /**
     * Row tallies, updated while the job runs. `null` until processing starts.
     */
    counts: Job.Counts | null;
    /**
     * How far along the job is, from 0 to 100.
     * @minimum 0
     * @maximum 100
     */
    progress: number | null;
    /**
     * Why the job failed, when `status` is `failed`. `null` otherwise. Individual row failures do not fail the job — they go to the error report instead.
     */
    errorMessage: string | null;
    /**
     * Export jobs: a temporary link to the generated file once the job completes. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` until then, and always `null` on import jobs.
     */
    downloadUrl: string | null;
    /**
     * Import and bulk edit jobs: a temporary link to a JSON report listing every failed row (`row` index, `code`, `message`; bulk edits also name the `inventoryId`) once the job completes with failures. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` when every row succeeded.
     */
    errorReportUrl: string | null;
    /**
     * When the job's files (export file, error report) are deleted — 7 days after completion. `null` while the job is still running.
     * @format date-time
     */
    expiresAt: OffersAPI.DateString | null;
    /**
     * When the job was created.
     * @format date-time
     */
    createdAt: string;
  }

  export namespace Job {
    export interface Counts {
      /**
       * How many rows the job covers. For a bulk edit, the number of lines the confirmed preview matched.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      total: number;
      /**
       * How many rows were processed successfully so far.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      succeeded: number;
      /**
       * How many rows failed so far. Failed import rows are listed in the error report at `errorReportUrl`.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      failed: number;
      /**
       * Bulk edits only: lines left unchanged because they were sold, removed or changed after the preview, could not take the change, or already had the new value. `succeeded + failed + skipped` equals `total` once the job completes. Absent on imports and exports.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      skipped?: number;
    }
  }
}

export interface BulkOperationImportTcgplayerParams {
  /**
   * The marketplace's own export file, unchanged. CSV, optionally gzip-compressed, up to 256 MB.
   */
  file: string;
  /**
   * `upsert` (the default) applies the file's rows on top of your current inventory. `replace` additionally sets every line the file does not mention to a quantity of zero.
   * @default upsert
   */
  mode?: 'upsert' | 'replace';
}

export interface BulkOperationImportTcgplayerResponse {
  /**
   * The import job, queued for processing. Poll `GET /v1/inventory/bulk/jobs/{jobId}` with its `id`.
   */
  job: BulkOperationImportTcgplayerResponse.Job;
}

export namespace BulkOperationImportTcgplayerResponse {
  export interface Job {
    /**
     * The job's identifier. Pass it to `GET /v1/inventory/bulk/jobs/{jobId}` to poll for progress and results.
     */
    id: string;
    /**
     * Whether this job is an `import`, an `export` or a bulk `edit` started with `POST /v1/inventory/bulk/edit/apply`.
     */
    kind: 'import' | 'export' | 'edit';
    /**
     * Where the job stands: `pending` (queued, not started), `processing` (running), `completed` (finished — results are ready), or `failed` (stopped before finishing; see `errorMessage`).
     */
    status: 'pending' | 'processing' | 'completed' | 'failed';
    /**
     * The file format the job reads or writes: `json` or `csv`. `null` on bulk edit jobs, which use no file.
     */
    format: 'json' | 'csv' | null;
    /**
     * Import jobs: `upsert` or `replace`. `null` on export and bulk edit jobs.
     */
    mode: 'upsert' | 'replace' | null;
    /**
     * Row tallies, updated while the job runs. `null` until processing starts.
     */
    counts: Job.Counts | null;
    /**
     * How far along the job is, from 0 to 100.
     * @minimum 0
     * @maximum 100
     */
    progress: number | null;
    /**
     * Why the job failed, when `status` is `failed`. `null` otherwise. Individual row failures do not fail the job — they go to the error report instead.
     */
    errorMessage: string | null;
    /**
     * Export jobs: a temporary link to the generated file once the job completes. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` until then, and always `null` on import jobs.
     */
    downloadUrl: string | null;
    /**
     * Import and bulk edit jobs: a temporary link to a JSON report listing every failed row (`row` index, `code`, `message`; bulk edits also name the `inventoryId`) once the job completes with failures. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` when every row succeeded.
     */
    errorReportUrl: string | null;
    /**
     * When the job's files (export file, error report) are deleted — 7 days after completion. `null` while the job is still running.
     * @format date-time
     */
    expiresAt: OffersAPI.DateString | null;
    /**
     * When the job was created.
     * @format date-time
     */
    createdAt: string;
  }

  export namespace Job {
    export interface Counts {
      /**
       * How many rows the job covers. For a bulk edit, the number of lines the confirmed preview matched.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      total: number;
      /**
       * How many rows were processed successfully so far.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      succeeded: number;
      /**
       * How many rows failed so far. Failed import rows are listed in the error report at `errorReportUrl`.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      failed: number;
      /**
       * Bulk edits only: lines left unchanged because they were sold, removed or changed after the preview, could not take the change, or already had the new value. `succeeded + failed + skipped` equals `total` once the job completes. Absent on imports and exports.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      skipped?: number;
    }
  }
}

export interface BulkOperationImportTcgPowerToolsParams {
  /**
   * The marketplace's own export file, unchanged. CSV, optionally gzip-compressed, up to 256 MB.
   */
  file: string;
  /**
   * `upsert` (the default) applies the file's rows on top of your current inventory. `replace` additionally sets every line the file does not mention to a quantity of zero.
   * @default upsert
   */
  mode?: 'upsert' | 'replace';
}

export interface BulkOperationImportTcgPowerToolsResponse {
  /**
   * The import job, queued for processing. Poll `GET /v1/inventory/bulk/jobs/{jobId}` with its `id`.
   */
  job: BulkOperationImportTcgPowerToolsResponse.Job;
}

export namespace BulkOperationImportTcgPowerToolsResponse {
  export interface Job {
    /**
     * The job's identifier. Pass it to `GET /v1/inventory/bulk/jobs/{jobId}` to poll for progress and results.
     */
    id: string;
    /**
     * Whether this job is an `import`, an `export` or a bulk `edit` started with `POST /v1/inventory/bulk/edit/apply`.
     */
    kind: 'import' | 'export' | 'edit';
    /**
     * Where the job stands: `pending` (queued, not started), `processing` (running), `completed` (finished — results are ready), or `failed` (stopped before finishing; see `errorMessage`).
     */
    status: 'pending' | 'processing' | 'completed' | 'failed';
    /**
     * The file format the job reads or writes: `json` or `csv`. `null` on bulk edit jobs, which use no file.
     */
    format: 'json' | 'csv' | null;
    /**
     * Import jobs: `upsert` or `replace`. `null` on export and bulk edit jobs.
     */
    mode: 'upsert' | 'replace' | null;
    /**
     * Row tallies, updated while the job runs. `null` until processing starts.
     */
    counts: Job.Counts | null;
    /**
     * How far along the job is, from 0 to 100.
     * @minimum 0
     * @maximum 100
     */
    progress: number | null;
    /**
     * Why the job failed, when `status` is `failed`. `null` otherwise. Individual row failures do not fail the job — they go to the error report instead.
     */
    errorMessage: string | null;
    /**
     * Export jobs: a temporary link to the generated file once the job completes. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` until then, and always `null` on import jobs.
     */
    downloadUrl: string | null;
    /**
     * Import and bulk edit jobs: a temporary link to a JSON report listing every failed row (`row` index, `code`, `message`; bulk edits also name the `inventoryId`) once the job completes with failures. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` when every row succeeded.
     */
    errorReportUrl: string | null;
    /**
     * When the job's files (export file, error report) are deleted — 7 days after completion. `null` while the job is still running.
     * @format date-time
     */
    expiresAt: OffersAPI.DateString | null;
    /**
     * When the job was created.
     * @format date-time
     */
    createdAt: string;
  }

  export namespace Job {
    export interface Counts {
      /**
       * How many rows the job covers. For a bulk edit, the number of lines the confirmed preview matched.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      total: number;
      /**
       * How many rows were processed successfully so far.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      succeeded: number;
      /**
       * How many rows failed so far. Failed import rows are listed in the error report at `errorReportUrl`.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      failed: number;
      /**
       * Bulk edits only: lines left unchanged because they were sold, removed or changed after the preview, could not take the change, or already had the new value. `succeeded + failed + skipped` equals `total` once the job completes. Absent on imports and exports.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      skipped?: number;
    }
  }
}

export interface BulkOperationExportParams {
  /**
   * Header param: The language to work in — `en`, `fr`, `it`, `es`, or `de`, with or without a region. Name searches match in that language where a translation exists, falling back to English. Defaults to English.
   */
  'Accept-Language'?: string;
  /**
   * Body param: The file format to generate: `json` or `csv`.
   */
  format: 'json' | 'csv';
  /**
   * Body param: Export only the lines matching these filters — the same filters `POST /v1/inventory/search` accepts. Omit to export your whole inventory. Lines with `uniqueKinds` are left out: files can't describe them.
   */
  filters?: BulkOperationExportParams.Filters;
}

export namespace BulkOperationExportParams {
  export interface Filters {
    /**
     * Free-text search against the product name, ranked by relevance. Also matches print numbers and expansion codes — `sephiroth 44` returns your Sephiroth numbered 44 first, and `msh-54`, `msh 54`, or `msh54` returns your copies of card 54 from the expansion coded MSH. Send an `Accept-Language` header to search names in another language.
     * @minLength 1
     */
    name?: string;
    /**
     * Return only lines of products with this print number, matched exactly ignoring case — `232`, `038`, `ST02-44`.
     * @minLength 1
     */
    printNumber?: string;
    /**
     * Exact match against the product's `nameSlug`, ignoring case — your lines of that card across every printing and expansion. Slugs come back on every product from `POST /v1/products/search`.
     * @minLength 1
     */
    nameSlug?: string;
    /**
     * Return the line whose `customId` equals this value, matched case-insensitively.
     * @minLength 1
     */
    customId?: string;
    /**
     * Return lines whose `customId` starts with this value, matched case-insensitively.
     * @minLength 1
     */
    customIdPrefix?: string;
    /**
     * Return lines whose `customId` contains this value, case-insensitively.
     * @minLength 1
     */
    customIdContains?: string;
    /**
     * Return lines whose `comment` contains this text, matched word by word — `binder 2` matches a comment containing those words in that order, not arbitrary substrings inside a word.
     * @minLength 1
     */
    commentContains?: string;
    /**
     * Return only the lines with these identifiers (1–200), as returned in `id` on every line.
     * @minItems 1
     * @maxItems 200
     */
    inventoryIds?: Array<string>;
    /**
     * Return only the lines whose `customId` equals one of these values (1–200), matched case-insensitively.
     * @minItems 1
     * @maxItems 200
     */
    customIds?: Array<string>;
    /**
     * Return only lines for these products (1–200). Product ids come from `GET /v1/products`.
     * @minItems 1
     * @maxItems 200
     */
    productIds?: Array<number | string>;
    /**
     * Return only lines from these expansions (1–200). Ids are returned by `GET /v1/games/{gameId}/expansions`.
     * @minItems 1
     * @maxItems 200
     */
    expansionId?: Array<number | string>;
    /**
     * Match lines by their tags — `{ "op": "or", "values": ["to-verify", "reserved"] }` returns lines carrying either tag; `"op": "and"` requires both. A `null` value matches lines with no tags at all.
     */
    tags?: InventoryLabelFilter;
    /**
     * Match lines by their location name — `{ "op": "or", "values": ["Store A"] }`. A `null` value matches lines with no location.
     */
    location?: InventoryLabelFilter;
    /**
     * Return only lines in these conditions — `{ "op": "or", "values": ["NM", "LP"] }`.
     */
    condition?: Filters.Condition;
    /**
     * Return only lines in these languages, as two-letter codes — `{ "op": "or", "values": ["en", "de"] }`.
     */
    language?: Filters.Language;
    /**
     * Return only lines with these finishes — `{ "op": "or", "values": ["Foil"] }`.
     */
    finish?: Filters.Finish;
    /**
     * Restrict to one or more product types — `{ "op": "or", "values": ["card"] }` for cards only.
     */
    productType?: Filters.ProductType;
    /**
     * Restrict to a single sealed-product category (e.g. `booster_box`, `bundle`). Only meaningful when filtering on `sealed`.
     * @minLength 1
     */
    productCategory?: string;
    /**
     * `true` returns only graded cards; `false` returns only raw cards. Omit to return both.
     */
    graded?: boolean;
    /**
     * `true` returns only lines published to the Marketplace; `false` returns only lines in your Collection. Omit to return both.
     */
    forSale?: boolean;
    /**
     * Return only lines whose quantity falls in this range, bounds inclusive.
     */
    quantity?: Filters.Quantity;
    /**
     * Return only for-sale lines whose listing price falls in this range. Compares the amount only, across currencies.
     */
    listingPrice?: Filters.ListingPrice;
    /**
     * Restrict to a single game, and optionally filter on that game's own attributes (rarity, color, …). Pass `{ "game": "mtg" }` for any MTG line, or add `filters: { rarity: { op: "or", values: ["mythic"] } }` to narrow further. To narrow to expansions, use `expansionId`.
     */
    gameFilters?:
      | Filters.Sorcery
      | Filters.Lorcana
      | Filters.MagicTheGathering
      | Filters.FleshAndBlood
      | Filters.PokMon
      | Filters.Wankul
      | Filters.OnePiece
      | Filters.YuGiOh
      | Filters.YuGiOhOcg
      | Filters.Rise
      | Filters.Riftbound
      | Filters.Drakerion
      | Filters.Cyberpunk
      | Filters.PokMonJapan
      | Filters.StarWarsUnlimited
      | Filters.ExampleGame
      | Filters.NarutoMythos
      | Filters.GrandArchive
      | Filters.EchoesOfAstra
      | Filters.DragonBallSuperFusionWorld
      | Filters.DragonBallSuperMasters
      | Filters.GundamCardGame
      | Filters.ChronoCore
      | Filters.PalworldTcg
      | Filters.AzukiTcg
      | Filters.DreamlandTcg;
  }

  export namespace Filters {
    export interface Condition {
      /**
       * `or` matches lines carrying any of the values; `and` requires all of them.
       */
      op: 'and' | 'or';
      /**
       * @minItems 1
       */
      values: Array<PricingAPI.CardCondition>;
    }

    export interface Language {
      /**
       * `or` matches lines carrying any of the values; `and` requires all of them.
       */
      op: 'and' | 'or';
      /**
       * @minItems 1
       * @maxItems 50
       */
      values: Array<string>;
    }

    export interface Finish {
      op: 'and' | 'or';
      values: Array<
        | 'Standard'
        | 'Foil'
        | 'Rainbow'
        | 'Gold'
        | 'Rainbow Foil'
        | 'Cold Foil'
        | 'Gold Foil'
        | 'Etched'
        | 'Signed'
        | 'Reverse Holo'
        | 'Blast Foil Rainbow'
        | 'Bubbles Foil'
        | 'Cracked Ice Foil'
        | 'Galaxy Foil'
        | 'Glitter Foil'
        | 'Multi Sideline Foil'
        | 'Rainbow Solid Texture Stamp'
        | 'Star Foil'
        | 'Surge Foil'
        | 'Full Art Gold Sign'
        | 'Depth Lenticular'
        | 'Flip Lenticular'
        | 'Lenticular'
        | 'Zarimoth'
        | 'Serialized'
        | 'Serialized Rose Gold'
        | 'Serialized Gold'
        | 'Holographic'
        | 'Embossed'
        | 'Holofoil'
        | 'Gold Stamp'
      >;
    }

    export interface ProductType {
      op: 'and' | 'or';
      values: Array<'card' | 'sealed'>;
    }

    export interface Quantity {
      /**
       * Lowest quantity to include, inclusive.
       * @minimum 0
       * @maximum 9007199254740991
       */
      min?: number;
      /**
       * Highest quantity to include, inclusive.
       * @minimum 0
       * @maximum 9007199254740991
       */
      max?: number;
    }

    export interface ListingPrice {
      /**
       * Lowest price to include, inclusive, as a decimal in the currency's major unit (`5` = 5.00).
       * @minimum 0
       */
      min?: number;
      /**
       * Highest price to include, inclusive, as a decimal in the currency's major unit.
       * @minimum 0
       */
      max?: number;
    }

    export interface Sorcery {
      game: 'sorcery';
      /**
       * @default {}
       */
      filters?: Sorcery.Filters;
    }

    export namespace Sorcery {
      export interface Filters {
        name?: Filters.Name;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        variant?: Filters.Variant;
        rarity?: Filters.Rarity;
        type?: Filters.Type;
        subType?: Filters.SubType;
        cost?: Filters.CostUnionMember0 | Filters.CostUnionMember1;
        elements?: Filters.Elements;
        airThreshold?: Filters.AirThresholdUnionMember0 | Filters.AirThresholdUnionMember1;
        fireThreshold?: Filters.FireThresholdUnionMember0 | Filters.FireThresholdUnionMember1;
        earthThreshold?: Filters.EarthThresholdUnionMember0 | Filters.EarthThresholdUnionMember1;
        waterThreshold?: Filters.WaterThresholdUnionMember0 | Filters.WaterThresholdUnionMember1;
        languages?: Filters.Languages;
        attack?: Filters.Attack;
        defense?: Filters.Defense;
        life?: Filters.Life;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Rainbow'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Rainbow'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Booster'
            | 'Promo'
            | 'Preconstructed Deck'
            | 'Store Kit'
            | 'Draft Kit'
            | 'Dust'
            | 'Pledge Pack'
            | 'Box Topper'
            | 'Welcome Kit'
            | 'Organized Play'
            | 'Alpha Investments'
            | 'Team Covenant'
            | 'Kickstarter'
            | 'Star City Games'
          >;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Unique' | 'Elite' | 'Exceptional' | 'Ordinary' | 'Curio'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<'Avatar' | 'Minion' | 'Magic' | 'Aura' | 'Artifact' | 'Site'>;
        }

        export interface SubType {
          op: 'and' | 'or';
          values: Array<
            | 'Mortal'
            | 'Beast'
            | 'Spirit'
            | 'Undead'
            | 'Demon'
            | 'Dragon'
            | 'Monster'
            | 'Sphinx'
            | 'Faerie'
            | 'Angel'
            | 'Giant'
            | 'Troll'
            | 'Dwarf'
            | 'Gnome'
            | 'Ogre'
            | 'Goblin'
            | 'Merfolk'
            | 'Armor'
            | 'Relic'
            | 'Device'
            | 'Monument'
            | 'Automaton'
            | 'Instruments'
            | 'Weapon'
            | 'Document'
            | 'Potion'
            | 'Tower'
            | 'Village'
            | 'Desert'
            | 'River'
          >;
        }

        export interface CostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostUnionMember1 {
          min: number;
          max: number;
        }

        export interface Elements {
          op: 'and' | 'or';
          values: Array<'water' | 'earth' | 'fire' | 'air'>;
        }

        export interface AirThresholdUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AirThresholdUnionMember1 {
          min: number;
          max: number;
        }

        export interface FireThresholdUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface FireThresholdUnionMember1 {
          min: number;
          max: number;
        }

        export interface EarthThresholdUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface EarthThresholdUnionMember1 {
          min: number;
          max: number;
        }

        export interface WaterThresholdUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface WaterThresholdUnionMember1 {
          min: number;
          max: number;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Attack {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Defense {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Life {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface Lorcana {
      game: 'lorcana';
      /**
       * @default {}
       */
      filters?: Lorcana.Filters;
    }

    export namespace Lorcana {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        color?: Filters.Color;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        cost?: Filters.Cost;
        ink?: Filters.Ink;
        traits?: Filters.Traits;
        type?: Filters.Type;
        languages?: Filters.Languages;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Uncommon'
            | 'Rare'
            | 'Super Rare'
            | 'Legendary'
            | 'Enchanted'
            | 'Epic'
            | 'Iconic'
            | 'Promo'
          >;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Amber' | 'Amethyst' | 'Emerald' | 'Ruby' | 'Sapphire' | 'Steel'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Cost {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Ink {
          op: 'and' | 'or';
          values: Array<'Inkable' | 'NonInkable'>;
        }

        export interface Traits {
          op: 'and' | 'or';
          values: Array<
            | 'Action'
            | 'Alien'
            | 'Ally'
            | 'Boss'
            | 'Broom'
            | 'Captain'
            | 'Colossus'
            | 'Deity'
            | 'Detective'
            | 'Dinosaur'
            | 'Dragon'
            | 'Dreamborn'
            | 'Entangled'
            | 'Fairy'
            | 'Floodborn'
            | 'Gargoyle'
            | 'Ghost'
            | 'Giant'
            | 'Hero'
            | 'Hunny'
            | 'Hyena'
            | 'Hyperia City'
            | 'Illusion'
            | 'Inventor'
            | 'Item'
            | 'King'
            | 'Knight'
            | 'Madrigal'
            | 'Mentor'
            | 'Monster'
            | 'Musketeer'
            | 'Obstacle'
            | 'Pirate'
            | 'Prince'
            | 'Princess'
            | 'Puppy'
            | 'Queen'
            | 'Racer'
            | 'Red Panda'
            | 'Robot'
            | 'Seven Dwarfs'
            | 'Song'
            | 'Sorcerer'
            | 'Storyborn'
            | 'Super'
            | 'Team'
            | 'Tigger'
            | 'Titan'
            | 'Toy'
            | 'Villain'
            | 'Vineling'
            | 'Whisper'
          >;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<'Action' | 'Character' | 'Item' | 'Location'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }
      }
    }

    export interface MagicTheGathering {
      game: 'mtg';
      /**
       * @default {}
       */
      filters?: MagicTheGathering.Filters;
    }

    export namespace MagicTheGathering {
      export interface Filters {
        name?: Filters.Name;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        color?: Filters.Color;
        colorIdentity?: Filters.ColorIdentity;
        rarity?: Filters.Rarity;
        type?: Filters.Type;
        manaValue?: Filters.UnionMember0 | Filters.UnionMember1;
        leadership?: Filters.Leadership;
        languages?: Filters.Languages;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Etched' | 'Signed'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Etched' | 'Signed'>;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'B' | 'G' | 'R' | 'W' | 'U' | 'C'>;
        }

        export interface ColorIdentity {
          op: 'and' | 'or';
          values: Array<'B' | 'G' | 'R' | 'W' | 'U' | 'C'>;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'bonus' | 'common' | 'uncommon' | 'rare' | 'mythic' | 'special'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<
            | 'Creature'
            | 'Planeswalker'
            | 'Battle'
            | 'Artifact'
            | 'Enchantment'
            | 'Instant'
            | 'Sorcery'
            | 'Land'
            | 'Other'
          >;
        }

        export interface UnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface UnionMember1 {
          min: number;
          max: number;
        }

        export interface Leadership {
          op: 'and' | 'or';
          values: Array<
            | 'alchemy'
            | 'brawl'
            | 'commander'
            | 'duel'
            | 'future'
            | 'gladiator'
            | 'historic'
            | 'legacy'
            | 'modern'
            | 'oathbreaker'
            | 'oldschool'
            | 'pauper'
            | 'paupercommander'
            | 'penny'
            | 'pioneer'
            | 'predh'
            | 'premodern'
            | 'standard'
            | 'standardbrawl'
            | 'competitivebrawl'
            | 'timeless'
            | 'vintage'
          >;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }
      }
    }

    export interface FleshAndBlood {
      game: 'fab';
      /**
       * @default {}
       */
      filters?: FleshAndBlood.Filters;
    }

    export namespace FleshAndBlood {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        classes?: Filters.Classes;
        talents?: Filters.Talents;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        types?: Filters.Types;
        subTypes?: Filters.SubTypes;
        color?: Filters.Color;
        cost?: Filters.Cost;
        languages?: Filters.Languages;
        variant?: Filters.Variant;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Rare'
            | 'Super Rare'
            | 'Majestic'
            | 'Legendary'
            | 'Fabled'
            | 'Token'
            | 'Marvel'
            | 'Promo'
          >;
        }

        export interface Classes {
          op: 'and' | 'or';
          values: Array<
            | 'Adjudicator'
            | 'Assassin'
            | 'Bard'
            | 'Brute'
            | 'Generic'
            | 'Guardian'
            | 'Illusionist'
            | 'Mechanologist'
            | 'Merchant'
            | 'Ninja'
            | 'Ranger'
            | 'Runeblade'
            | 'Shapeshifter'
            | 'Warrior'
            | 'Wizard'
          >;
        }

        export interface Talents {
          op: 'and' | 'or';
          values: Array<
            | 'Chaos'
            | 'Draconic'
            | 'Earth'
            | 'Elemental'
            | 'Ice'
            | 'Light'
            | 'Lightning'
            | 'Mystic'
            | 'Rosetta'
            | 'Royal'
            | 'Shadow'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Rainbow Foil' | 'Cold Foil' | 'Gold Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Rainbow Foil' | 'Cold Foil' | 'Gold Foil'>;
        }

        export interface Types {
          op: 'and' | 'or';
          values: Array<
            | 'Action'
            | 'Attack Reaction'
            | 'Block'
            | 'Defense Reaction'
            | 'Demi-Hero'
            | 'Equipment'
            | 'Hero'
            | 'Instant'
            | 'Macro'
            | 'Mentor'
            | 'Resource'
            | 'Token'
            | 'Weapon'
          >;
        }

        export interface SubTypes {
          op: 'and' | 'or';
          values: Array<
            | '(1H)'
            | '(2H)'
            | 'Affliction'
            | 'Ally'
            | 'Angel'
            | 'Arms'
            | 'Arrow'
            | 'Ash'
            | 'Attack'
            | 'Aura'
            | 'Axe'
            | 'Base'
            | 'Book'
            | 'Bow'
            | 'Brush'
            | 'Chest'
            | 'Chi'
            | 'Claw'
            | 'Club'
            | 'Construct'
            | 'Dagger'
            | 'Demon'
            | 'Dragon'
            | 'Evo'
            | 'Fiddle'
            | 'Figment'
            | 'Flail'
            | 'Gem'
            | 'Gun'
            | 'Hammer'
            | 'Head'
            | 'Invocation'
            | 'Item'
            | 'Landmark'
            | 'Legs'
            | 'Lute'
            | 'Mercenary'
            | 'Off-Hand'
            | 'Orb'
            | 'Pistol'
            | 'Polearm'
            | 'Quiver'
            | 'Rock'
            | 'Scepter'
            | 'Scroll'
            | 'Scythe'
            | 'Shuriken'
            | 'Song'
            | 'Staff'
            | 'Sword'
            | 'Trap'
            | 'Wrench'
            | 'Young'
          >;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Red' | 'Yellow' | 'Blue'>;
        }

        export interface Cost {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Unlimited'
            | 'Marvel'
            | 'Marvel Alternate Art'
            | 'Extended Art'
            | 'Alternate Art'
            | 'Alternate Art #A'
            | 'Alternate Art #B'
            | 'Alternate Art #C'
            | 'CC'
          >;
        }
      }
    }

    export interface PokMon {
      game: 'pokemon';
      /**
       * @default {}
       */
      filters?: PokMon.Filters;
    }

    export namespace PokMon {
      export interface Filters {
        cardType?: Filters.CardType;
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        variant?: Filters.Variant;
        pokemonTypes?: Filters.PokemonTypes;
        languages?: Filters.Languages;
        hp?: Filters.Hp;
        stage?: Filters.Stage;
        retreatCost?: Filters.RetreatCost;
      }

      export namespace Filters {
        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Pokemon' | 'Trainer' | 'Energy'>;
        }

        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'ACE_SPEC_RARE'
            | 'AMAZING_RARE'
            | 'BLACK_WHITE_RARE'
            | 'CLASSIC'
            | 'CLASSIC_COLLECTION'
            | 'COMMON'
            | 'CROWN'
            | 'DOUBLE_RARE'
            | 'FOUR_DIAMOND'
            | 'FULL_ART_TRAINER'
            | 'FUTURISTIC_RARE'
            | 'HOLO_RARE_V'
            | 'HOLO_RARE_VMAX'
            | 'HOLO_RARE_VSTAR'
            | 'HOLO_RARE'
            | 'HYPER_RARE'
            | 'ILLUSTRATION_RARE'
            | 'LEGEND'
            | 'MEGA_ATTACK_RARE'
            | 'NONE'
            | 'ONE_DIAMOND'
            | 'ONE_SHINY'
            | 'ONE_STAR'
            | 'PIKACHU_RARE'
            | 'PROMO'
            | 'RADIANT_RARE'
            | 'RARE_BREAK'
            | 'RARE_HOLO_EX'
            | 'RARE_HOLO_GX'
            | 'RARE_HOLO_LV_X'
            | 'RARE_HOLO_STAR'
            | 'RARE_HOLO'
            | 'RARE_PRIME'
            | 'RARE_PRISM_STAR'
            | 'RARE_RAINBOW'
            | 'RARE_SHINING'
            | 'RARE_SHINY_GX'
            | 'RARE'
            | 'RGB_RARE'
            | 'SECRET_RARE'
            | 'SHINY_RARE_V'
            | 'SHINY_RARE_VMAX'
            | 'SHINY_RARE'
            | 'SHINY_ULTRA_RARE'
            | 'SPECIAL_ILLUSTRATION_RARE'
            | 'THREE_DIAMOND'
            | 'THREE_STAR'
            | 'TRAINER_GALLERY_RARE_HOLO'
            | 'TWO_DIAMOND'
            | 'TWO_SHINY'
            | 'TWO_STAR'
            | 'ULTRA_RARE'
            | 'UNCOMMON'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Reverse Holo' | 'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Reverse Holo' | 'Standard' | 'Foil'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | '1st Edition'
            | 'Unlimited'
            | 'Poke Ball Pattern'
            | 'Master Ball Pattern'
            | 'Friend Ball Pattern'
            | 'Love Ball Pattern'
            | 'Dusk Ball Pattern'
            | 'Quick Ball Pattern'
            | 'Team Rocket'
            | 'Energy Symbol Pattern'
            | 'Holiday Calendar'
          >;
        }

        export interface PokemonTypes {
          op: 'and' | 'or';
          values: Array<
            | 'Colorless'
            | 'Dark'
            | 'Dragon'
            | 'Fairy'
            | 'Fighting'
            | 'Fire'
            | 'Grass'
            | 'Electric'
            | 'Steel'
            | 'Psychic'
            | 'Water'
          >;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Hp {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Stage {
          op: 'and' | 'or';
          values: Array<
            | 'Baby'
            | 'Basic'
            | 'BREAK'
            | 'GX'
            | 'LEVEL-UP'
            | 'MEGA'
            | 'RESTORED'
            | 'Stage1'
            | 'Stage2'
            | 'V'
            | 'V-UNION'
            | 'VMAX'
            | 'VSTAR'
          >;
        }

        export interface RetreatCost {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface Wankul {
      game: 'wankul';
      /**
       * @default {}
       */
      filters?: Wankul.Filters;
    }

    export namespace Wankul {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        cost?: Filters.Cost;
        force?: Filters.Force;
        effigyName?: Filters.EffigyName;
        languages?: Filters.Languages;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'T'
            | 'C'
            | 'UC'
            | 'R'
            | 'UR1'
            | 'UR2'
            | 'L-B'
            | 'L-A'
            | 'L-O'
            | 'T-OR'
            | 'PGW-23'
            | 'PGW-24'
            | 'NOEL-23'
            | 'SP-CIV'
            | 'SP-LEG'
            | 'SP-CAR'
            | 'SP-POP'
            | 'SP-TV'
            | 'SP-JV'
            | 'G-P'
            | 'E-D'
            | 'E-G'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Cost {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Force {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface EffigyName {
          op: 'and' | 'or';
          values: Array<'Terrain' | 'Laink' | 'Terracid' | 'Guest' | 'Random' | 'Gagnant Ticket Or'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }
      }
    }

    export interface OnePiece {
      game: 'onepiece';
      /**
       * @default {}
       */
      filters?: OnePiece.Filters;
    }

    export namespace OnePiece {
      export interface Filters {
        name?: Filters.Name;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        color?: Filters.Color;
        rarity?: Filters.Rarity;
        variant?: Filters.Variant;
        attribute?: Filters.Attribute;
        languages?: Filters.Languages;
        type?: Filters.Type;
        life?: Filters.Life;
        power?: Filters.Power;
        cost?: Filters.Cost;
        counter?: Filters.Counter;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'R' | 'G' | 'U' | 'P' | 'B' | 'Y'>;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'common'
            | 'uncommon'
            | 'rare'
            | 'super_rare'
            | 'secret_rare'
            | 'promo'
            | 'leader'
            | 'special'
            | 'treasure_rare'
          >;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Alternate Art'
            | 'Manga'
            | 'Promo'
            | 'Super Pre-Release'
            | 'Jolly Roger Foil'
            | 'Textured Foil'
            | 'Alternate Manga Art'
            | 'Full Art'
            | 'Wanted Poster'
            | 'SP'
            | 'Pirate Foil'
            | 'Gold'
            | 'Silver'
            | 'Box Topper'
            | 'Reprint'
            | 'Super Alternate Art'
            | 'Treasure Rare'
            | 'Gem'
            | 'Serial Numbered'
          >;
        }

        export interface Attribute {
          op: 'and' | 'or';
          values: Array<'Strike' | 'Slash' | 'Special' | 'Ranged' | 'Wisdom'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<'Leader' | 'DON!!' | 'Character' | 'Event' | 'Stage'>;
        }

        export interface Life {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Power {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Cost {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Counter {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface YuGiOh {
      game: 'ygo';
      /**
       * @default {}
       */
      filters?: YuGiOh.Filters;
    }

    export namespace YuGiOh {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        variant?: Filters.Variant;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        type?: Filters.Type;
        attribute?: Filters.Attribute;
        race?: Filters.Race;
        linkMarkers?: Filters.LinkMarkers;
        languages?: Filters.Languages;
        atk?: Filters.Atk;
        def?: Filters.Def;
        level?: Filters.Level;
        rank?: Filters.Rank;
        scale?: Filters.Scale;
        linkRating?: Filters.LinkRating;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Rare'
            | 'Super Rare'
            | 'Ultra Rare'
            | 'Secret Rare'
            | 'Ultimate Rare'
            | 'Ghost Rare'
            | 'Ghost/Gold Rare'
            | 'Gold Rare'
            | 'Gold Secret Rare'
            | 'Premium Gold Rare'
            | 'Platinum Rare'
            | 'Platinum Secret Rare'
            | 'Prismatic Secret Rare'
            | 'Prismatic Ultimate Rare'
            | "Prismatic Collector's Rare"
            | 'Quarter Century Secret Rare'
            | '10000 Secret Rare'
            | 'Starlight Rare'
            | "Collector's Rare"
            | 'Extra Secret Rare'
            | 'Ultra Secret Rare'
            | 'Starfoil Rare'
            | 'Shatterfoil Rare'
            | 'Mosaic Rare'
            | 'Holographic Rare'
            | 'Parallel Rare'
            | 'Normal Parallel Rare'
            | 'Super Parallel Rare'
            | 'Ultra Parallel Rare'
            | 'Secret Parallel Rare'
            | 'Duel Terminal Normal Parallel Rare'
            | 'Duel Terminal Rare Parallel Rare'
            | 'Duel Terminal Super Parallel Rare'
            | 'Duel Terminal Ultra Parallel Rare'
            | 'Duel Terminal Secret Parallel Rare'
            | 'Duel Terminal Technology Common'
            | 'Duel Terminal Technology Ultra Rare'
            | 'Emblazoned Rare'
            | 'Emblazoned Ultra Rare'
            | 'Emblazoned Secret Rare'
            | "Ultra Pharaoh's Rare"
            | "Secret Pharaoh's Rare"
            | 'Millennium Rare'
            | 'Millennium Super Rare'
            | 'Millennium Ultra Rare'
            | 'Millennium Secret Rare'
            | 'Millennium Gold Rare'
            | 'Grand Master Rare'
            | '20th Secret Rare'
            | 'Kaiba Corporation Common'
            | 'Kaiba Corporation Rare'
            | 'Kaiba Corporation Ultra Rare'
            | 'Short Print'
            | 'Super Short Print'
            | 'Speed Duel Skill'
            | 'Token'
            | 'Promo'
          >;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Alternate Art'
            | 'New Art'
            | 'Art 7'
            | 'Art 8'
            | 'HERO Art'
            | 'Extended Art'
            | 'Japanese Artwork'
            | 'Blue'
            | 'Green'
            | 'Purple'
            | 'Red'
            | 'Silver'
            | 'Bronze'
            | 'Yellow'
            | 'Orange'
            | 'Black'
            | 'OTS Stamp'
            | 'Judge Stamp'
            | 'Regional Stamp'
            | 'Stamp'
            | 'Misprint'
            | 'Oversized'
            | 'Limited Edition'
            | 'Reprint'
            | 'Classic Style'
            | 'Logo'
            | 'Original Layout'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<
            | 'Effect Monster'
            | 'Flip Effect Monster'
            | 'Flip Tuner Effect Monster'
            | 'Fusion Monster'
            | 'Gemini Monster'
            | 'Link Monster'
            | 'Normal Monster'
            | 'Normal Tuner Monster'
            | 'Pendulum Effect Fusion Monster'
            | 'Pendulum Effect Monster'
            | 'Pendulum Effect Ritual Monster'
            | 'Pendulum Flip Effect Monster'
            | 'Pendulum Normal Monster'
            | 'Pendulum Tuner Effect Monster'
            | 'Ritual Effect Monster'
            | 'Ritual Monster'
            | 'Skill Card'
            | 'Spell Card'
            | 'Spirit Monster'
            | 'Synchro Monster'
            | 'Synchro Pendulum Effect Monster'
            | 'Synchro Tuner Monster'
            | 'Token'
            | 'Toon Monster'
            | 'Trap Card'
            | 'Tuner Monster'
            | 'Union Effect Monster'
            | 'XYZ Monster'
            | 'XYZ Pendulum Effect Monster'
          >;
        }

        export interface Attribute {
          op: 'and' | 'or';
          values: Array<'DARK' | 'DIVINE' | 'EARTH' | 'FIRE' | 'LIGHT' | 'WATER' | 'WIND'>;
        }

        export interface Race {
          op: 'and' | 'or';
          values: Array<
            | 'Abidos the Th'
            | 'Adrian Gecko'
            | 'Alexis Rhodes'
            | 'Amnael'
            | 'Andrew'
            | 'Aqua'
            | 'Arkana'
            | 'Aster Phoenix'
            | 'Axel Brodie'
            | 'Bastion Misaw'
            | 'Beast'
            | 'Beast-Warrior'
            | 'Bonz'
            | 'Camula'
            | 'Chazz Princet'
            | 'Christine'
            | 'Chumley Huffi'
            | 'Continuous'
            | 'Counter'
            | 'Creator God'
            | 'Cyberse'
            | 'David'
            | 'Dinosaur'
            | 'Divine-Beast'
            | 'Don Zaloog'
            | 'Dr. Vellian C'
            | 'Dragon'
            | 'Emma'
            | 'Equip'
            | 'Espa Roba'
            | 'Fairy'
            | 'Field'
            | 'Fiend'
            | 'Fish'
            | 'Illusion'
            | 'Insect'
            | 'Ishizu'
            | 'Ishizu Ishtar'
            | 'Jaden Yuki'
            | 'Jesse Anderso'
            | 'Joey'
            | 'Joey Wheeler'
            | 'Kagemaru'
            | 'Kaiba'
            | 'Keith'
            | 'Lumis Umbra'
            | 'Lumis and Umb'
            | 'Machine'
            | 'Mai'
            | 'Mai Valentine'
            | 'Mako'
            | 'Nightshroud'
            | 'Normal'
            | 'Odion'
            | 'Paradox Broth'
            | 'Pegasus'
            | 'Plant'
            | 'Psychic'
            | 'Pyro'
            | 'Quick-Play'
            | 'Reptile'
            | 'Rex'
            | 'Ritual'
            | 'Rock'
            | 'Sea Serpent'
            | 'Seto Kaiba'
            | 'Spellcaster'
            | 'Syrus Truesda'
            | 'Tania'
            | 'Tea Gardner'
            | 'The Supreme K'
            | 'Thelonious Vi'
            | 'Thunder'
            | 'Titan'
            | 'Tyranno Hassl'
            | 'Warrior'
            | 'Weevil'
            | 'Winged Beast'
            | 'Wyrm'
            | 'Yami Bakura'
            | 'Yami Marik'
            | 'Yami Yugi'
            | 'Yubel'
            | 'Yugi'
            | 'Zane Truesdal'
            | 'Zombie'
          >;
        }

        export interface LinkMarkers {
          op: 'and' | 'or';
          values: Array<
            'Top-Left' | 'Top' | 'Top-Right' | 'Left' | 'Right' | 'Bottom-Left' | 'Bottom' | 'Bottom-Right'
          >;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Atk {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Def {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Level {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Rank {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Scale {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface LinkRating {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface YuGiOhOcg {
      game: 'ygo-ocg';
      /**
       * @default {}
       */
      filters?: YuGiOhOcg.Filters;
    }

    export namespace YuGiOhOcg {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        variant?: Filters.Variant;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        type?: Filters.Type;
        attribute?: Filters.Attribute;
        race?: Filters.Race;
        linkMarkers?: Filters.LinkMarkers;
        languages?: Filters.Languages;
        atk?: Filters.Atk;
        def?: Filters.Def;
        level?: Filters.Level;
        rank?: Filters.Rank;
        scale?: Filters.Scale;
        linkRating?: Filters.LinkRating;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Rare'
            | 'Super Rare'
            | 'Ultra Rare'
            | 'Secret Rare'
            | 'Ultimate Rare'
            | 'Ghost Rare'
            | 'Ghost/Gold Rare'
            | 'Gold Rare'
            | 'Gold Secret Rare'
            | 'Premium Gold Rare'
            | 'Platinum Rare'
            | 'Platinum Secret Rare'
            | 'Prismatic Secret Rare'
            | 'Prismatic Ultimate Rare'
            | "Prismatic Collector's Rare"
            | 'Quarter Century Secret Rare'
            | '10000 Secret Rare'
            | 'Starlight Rare'
            | "Collector's Rare"
            | 'Extra Secret Rare'
            | 'Ultra Secret Rare'
            | 'Starfoil Rare'
            | 'Shatterfoil Rare'
            | 'Mosaic Rare'
            | 'Holographic Rare'
            | 'Parallel Rare'
            | 'Normal Parallel Rare'
            | 'Super Parallel Rare'
            | 'Ultra Parallel Rare'
            | 'Secret Parallel Rare'
            | 'Duel Terminal Normal Parallel Rare'
            | 'Duel Terminal Rare Parallel Rare'
            | 'Duel Terminal Super Parallel Rare'
            | 'Duel Terminal Ultra Parallel Rare'
            | 'Duel Terminal Secret Parallel Rare'
            | 'Duel Terminal Technology Common'
            | 'Duel Terminal Technology Ultra Rare'
            | 'Emblazoned Rare'
            | 'Emblazoned Ultra Rare'
            | 'Emblazoned Secret Rare'
            | "Ultra Pharaoh's Rare"
            | "Secret Pharaoh's Rare"
            | 'Millennium Rare'
            | 'Millennium Super Rare'
            | 'Millennium Ultra Rare'
            | 'Millennium Secret Rare'
            | 'Millennium Gold Rare'
            | 'Grand Master Rare'
            | '20th Secret Rare'
            | 'Kaiba Corporation Common'
            | 'Kaiba Corporation Rare'
            | 'Kaiba Corporation Ultra Rare'
            | 'Short Print'
            | 'Super Short Print'
            | 'Speed Duel Skill'
            | 'Token'
            | 'Promo'
          >;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Alternate Art'
            | 'New Art'
            | 'Art 7'
            | 'Art 8'
            | 'HERO Art'
            | 'Extended Art'
            | 'Japanese Artwork'
            | 'Blue'
            | 'Green'
            | 'Purple'
            | 'Red'
            | 'Silver'
            | 'Bronze'
            | 'Yellow'
            | 'Orange'
            | 'Black'
            | 'OTS Stamp'
            | 'Judge Stamp'
            | 'Regional Stamp'
            | 'Stamp'
            | 'Misprint'
            | 'Oversized'
            | 'Limited Edition'
            | 'Reprint'
            | 'Classic Style'
            | 'Logo'
            | 'Original Layout'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<
            | 'Effect Monster'
            | 'Flip Effect Monster'
            | 'Flip Tuner Effect Monster'
            | 'Fusion Monster'
            | 'Gemini Monster'
            | 'Link Monster'
            | 'Normal Monster'
            | 'Normal Tuner Monster'
            | 'Pendulum Effect Fusion Monster'
            | 'Pendulum Effect Monster'
            | 'Pendulum Effect Ritual Monster'
            | 'Pendulum Flip Effect Monster'
            | 'Pendulum Normal Monster'
            | 'Pendulum Tuner Effect Monster'
            | 'Ritual Effect Monster'
            | 'Ritual Monster'
            | 'Skill Card'
            | 'Spell Card'
            | 'Spirit Monster'
            | 'Synchro Monster'
            | 'Synchro Pendulum Effect Monster'
            | 'Synchro Tuner Monster'
            | 'Token'
            | 'Toon Monster'
            | 'Trap Card'
            | 'Tuner Monster'
            | 'Union Effect Monster'
            | 'XYZ Monster'
            | 'XYZ Pendulum Effect Monster'
          >;
        }

        export interface Attribute {
          op: 'and' | 'or';
          values: Array<'DARK' | 'DIVINE' | 'EARTH' | 'FIRE' | 'LIGHT' | 'WATER' | 'WIND'>;
        }

        export interface Race {
          op: 'and' | 'or';
          values: Array<
            | 'Abidos the Th'
            | 'Adrian Gecko'
            | 'Alexis Rhodes'
            | 'Amnael'
            | 'Andrew'
            | 'Aqua'
            | 'Arkana'
            | 'Aster Phoenix'
            | 'Axel Brodie'
            | 'Bastion Misaw'
            | 'Beast'
            | 'Beast-Warrior'
            | 'Bonz'
            | 'Camula'
            | 'Chazz Princet'
            | 'Christine'
            | 'Chumley Huffi'
            | 'Continuous'
            | 'Counter'
            | 'Creator God'
            | 'Cyberse'
            | 'David'
            | 'Dinosaur'
            | 'Divine-Beast'
            | 'Don Zaloog'
            | 'Dr. Vellian C'
            | 'Dragon'
            | 'Emma'
            | 'Equip'
            | 'Espa Roba'
            | 'Fairy'
            | 'Field'
            | 'Fiend'
            | 'Fish'
            | 'Illusion'
            | 'Insect'
            | 'Ishizu'
            | 'Ishizu Ishtar'
            | 'Jaden Yuki'
            | 'Jesse Anderso'
            | 'Joey'
            | 'Joey Wheeler'
            | 'Kagemaru'
            | 'Kaiba'
            | 'Keith'
            | 'Lumis Umbra'
            | 'Lumis and Umb'
            | 'Machine'
            | 'Mai'
            | 'Mai Valentine'
            | 'Mako'
            | 'Nightshroud'
            | 'Normal'
            | 'Odion'
            | 'Paradox Broth'
            | 'Pegasus'
            | 'Plant'
            | 'Psychic'
            | 'Pyro'
            | 'Quick-Play'
            | 'Reptile'
            | 'Rex'
            | 'Ritual'
            | 'Rock'
            | 'Sea Serpent'
            | 'Seto Kaiba'
            | 'Spellcaster'
            | 'Syrus Truesda'
            | 'Tania'
            | 'Tea Gardner'
            | 'The Supreme K'
            | 'Thelonious Vi'
            | 'Thunder'
            | 'Titan'
            | 'Tyranno Hassl'
            | 'Warrior'
            | 'Weevil'
            | 'Winged Beast'
            | 'Wyrm'
            | 'Yami Bakura'
            | 'Yami Marik'
            | 'Yami Yugi'
            | 'Yubel'
            | 'Yugi'
            | 'Zane Truesdal'
            | 'Zombie'
          >;
        }

        export interface LinkMarkers {
          op: 'and' | 'or';
          values: Array<
            'Top-Left' | 'Top' | 'Top-Right' | 'Left' | 'Right' | 'Bottom-Left' | 'Bottom' | 'Bottom-Right'
          >;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Atk {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Def {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Level {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Rank {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Scale {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface LinkRating {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface Rise {
      game: 'rise';
      /**
       * @default {}
       */
      filters?: Rise.Filters;
    }

    export namespace Rise {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        variant?: Filters.Variant;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        types?: Filters.Types;
        rank?: Filters.Rank;
        plane?: Filters.Plane;
        subtypes?: Filters.Subtypes;
        abilities?: Filters.Abilities;
        attack?: Filters.AttackUnionMember0 | Filters.AttackUnionMember1;
        defense?: Filters.DefenseUnionMember0 | Filters.DefenseUnionMember1;
        life?: Filters.LifeUnionMember0 | Filters.LifeUnionMember1;
        maxLevel?: Filters.MaxLevelUnionMember0 | Filters.MaxLevelUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Uncommon' | 'Rare' | 'Legendary'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Standard'
            | 'Animated Lenticular'
            | 'Black Border'
            | 'Box Topper'
            | 'Collector'
            | 'Collector Gold'
            | 'Collector Lenticular'
            | 'Collector Pink'
            | 'Collector Silver'
            | 'Collector Serialized'
            | 'Collector Wavy'
            | 'Craked Ice'
            | 'Full Art'
            | 'Gamma'
            | 'Gold'
            | 'GoldenTicket'
            | 'Holographic'
            | 'Oil Card'
            | 'Posca'
            | 'POSCA Hand Drawn Card'
            | 'Poker Card'
            | 'Sketch Art'
            | 'Sketch stamp'
            | 'Special'
            | 'Star Foil'
            | 'Test Lenticular Card'
            | 'Trame'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<
            | 'Standard'
            | 'Foil'
            | 'Blast Foil Rainbow'
            | 'Bubbles Foil'
            | 'Cracked Ice Foil'
            | 'Galaxy Foil'
            | 'Glitter Foil'
            | 'Gold Foil'
            | 'Gold Stamp'
            | 'Multi Sideline Foil'
            | 'Rainbow Foil'
            | 'Rainbow Solid Texture Stamp'
            | 'Star Foil'
            | 'Surge Foil'
            | 'Full Art Gold Sign'
            | 'Depth Lenticular'
            | 'Flip Lenticular'
            | 'Lenticular'
          >;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<
            | 'Standard'
            | 'Foil'
            | 'Blast Foil Rainbow'
            | 'Bubbles Foil'
            | 'Cracked Ice Foil'
            | 'Galaxy Foil'
            | 'Glitter Foil'
            | 'Gold Foil'
            | 'Gold Stamp'
            | 'Multi Sideline Foil'
            | 'Rainbow Foil'
            | 'Rainbow Solid Texture Stamp'
            | 'Star Foil'
            | 'Surge Foil'
            | 'Full Art Gold Sign'
            | 'Depth Lenticular'
            | 'Flip Lenticular'
            | 'Lenticular'
          >;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Types {
          op: 'and' | 'or';
          values: Array<
            'Creature' | 'Incantation' | 'Imminent' | 'Summoner' | 'Door' | 'Level Up' | 'Dungeon'
          >;
        }

        export interface Rank {
          op: 'and' | 'or';
          values: Array<'None' | 'Rank 1' | 'Rank 2' | 'Rank 3' | 'Rank 4' | 'Rank Infinite'>;
        }

        export interface Plane {
          op: 'and' | 'or';
          values: Array<'Ground' | 'Aerial'>;
        }

        export interface Subtypes {
          op: 'and' | 'or';
          values: Array<
            | 'Angel'
            | 'Assassin'
            | 'Demon'
            | 'Dragon'
            | 'Fairy'
            | 'Spirit'
            | 'Zombie'
            | 'Skeleton'
            | 'Cat'
            | 'Bat'
            | 'Chief'
            | 'Dog'
            | 'Dwarf'
            | 'Golem'
            | 'Knight'
            | 'Lich'
            | 'Clone'
            | 'Divinity'
            | 'Monster'
            | 'Food'
            | 'Octopus'
            | 'Slime'
            | 'Spider'
            | 'Undead'
            | 'Vampyr'
            | 'Witch'
            | 'Worm'
            | 'Insect'
            | 'Keyper'
            | 'Plant'
            | 'Unicorn'
            | 'Robot'
            | '???'
          >;
        }

        export interface Abilities {
          op: 'and' | 'or';
          values: Array<
            | 'Flying'
            | 'Reach'
            | 'Pierce'
            | 'Fightback'
            | 'Immunity'
            | 'Persistence'
            | 'Wall-pass'
            | 'Reanimate'
            | 'Root'
            | 'Horde'
            | 'Symbiosis'
            | 'Morpher'
            | 'Together'
            | 'Equipment'
            | 'Disease'
            | 'Candy'
            | 'Fixed Price'
            | 'Multi-target'
            | 'Range'
            | 'Water'
            | 'Fire'
            | 'Electric'
            | 'Ice'
            | 'Poison'
            | 'Assimilation'
            | 'Explosion'
            | 'Advantage'
            | 'Cloning'
            | 'Iron Skin'
            | 'Drain'
            | 'Dodge'
            | 'Possession'
            | 'Bleeding'
            | 'Haste'
            | 'Riposte'
            | 'Set'
            | 'Amok'
            | 'Diversion'
            | 'Exhumation'
            | 'Chained'
            | 'Bomb'
            | 'Adept'
            | 'Parasite'
            | 'Allergy'
            | 'Imitator'
            | 'Lock'
            | 'Madness'
            | 'Paranoia'
            | 'Paralysis'
            | 'Schizophrenia'
            | 'Cooling'
            | 'Cold'
            | 'Constancy'
            | 'Copycat'
            | 'Distance'
            | 'Earth'
            | 'Fixed Time'
            | 'Food'
            | 'Shadow'
            | 'Splash'
            | 'Trauma'
            | 'Velocity'
            | 'Web'
          >;
        }

        export interface AttackUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AttackUnionMember1 {
          min: number;
          max: number;
        }

        export interface DefenseUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface DefenseUnionMember1 {
          min: number;
          max: number;
        }

        export interface LifeUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface LifeUnionMember1 {
          min: number;
          max: number;
        }

        export interface MaxLevelUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface MaxLevelUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface Riftbound {
      game: 'riftbound';
      /**
       * @default {}
       */
      filters?: Riftbound.Filters;
    }

    export namespace Riftbound {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        cardType?: Filters.CardType;
        superType?: Filters.SuperType;
        domains?: Filters.Domains;
        cardTags?: Filters.CardTags;
        energyCost?: Filters.EnergyCostUnionMember0 | Filters.EnergyCostUnionMember1;
        mightCost?: Filters.MightCostUnionMember0 | Filters.MightCostUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Showcase'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Unit' | 'Spell' | 'Gear' | 'Rune' | 'Battlefield' | 'Legend' | 'Card'>;
        }

        export interface SuperType {
          op: 'and' | 'or';
          values: Array<'Basic' | 'Champion' | 'Signature' | 'Token' | 'Unit'>;
        }

        export interface Domains {
          op: 'and' | 'or';
          values: Array<'Fury' | 'Calm' | 'Chaos' | 'Mind' | 'Body' | 'Order' | 'Neutral'>;
        }

        export interface CardTags {
          op: 'and' | 'or';
          values: Array<
            | 'Ahri'
            | 'Akali'
            | 'Akshan'
            | 'Ambessa'
            | 'Anivia'
            | 'Annie'
            | 'Aphelios'
            | 'Ashe'
            | 'Azir'
            | 'Bard'
            | 'Blitzcrank'
            | 'Caitlyn'
            | 'Darius'
            | 'Diana'
            | 'Dr. Mundo'
            | 'Draven'
            | 'Ekko'
            | 'Evelynn'
            | 'Ezreal'
            | 'Fiora'
            | 'Fizz'
            | 'Gangplank'
            | 'Garen'
            | 'Graves'
            | 'Heimerdinger'
            | 'Hwei'
            | 'Illaoi'
            | 'Irelia'
            | 'Ivern'
            | 'Janna'
            | 'Jarvan IV'
            | 'Jax'
            | 'Jayce'
            | 'Jhin'
            | 'Jinx'
            | "Kai'Sa"
            | 'Karma'
            | 'Karthus'
            | 'Kayle'
            | 'Kayn'
            | 'Kennen'
            | "Kha'Zix"
            | "Kog'Maw"
            | "K'Sante"
            | 'LeBlanc'
            | 'Lee Sin'
            | 'Leona'
            | 'Lillia'
            | 'Lucian'
            | 'Lulu'
            | 'Lux'
            | 'Malzahar'
            | 'Master Yi'
            | 'Mel'
            | 'Miss Fortune'
            | 'Mordekaiser'
            | 'Morgana'
            | 'Nami'
            | 'Nasus'
            | 'Neeko'
            | 'Nidalee'
            | 'Nilah'
            | 'Nocturne'
            | 'Orianna'
            | 'Ornn'
            | 'Poppy'
            | 'Pyke'
            | 'Qiyana'
            | "Rek'Sai"
            | 'Rell'
            | 'Renata Glasc'
            | 'Renekton'
            | 'Rengar'
            | 'Riven'
            | 'Rumble'
            | 'Seraphine'
            | 'Sett'
            | 'Shen'
            | 'Sivir'
            | 'Sona'
            | 'Soraka'
            | 'Swain'
            | 'Syndra'
            | 'Taric'
            | 'Teemo'
            | 'Tryndamere'
            | 'Twisted Fate'
            | 'Udyr'
            | 'Vayne'
            | 'Vex'
            | 'Vi'
            | 'Viktor'
            | 'Volibear'
            | 'Warwick'
            | 'Xerath'
            | 'Xin Zhao'
            | 'Yasuo'
            | 'Yone'
            | 'Yuumi'
            | 'Zed'
            | 'Ziggs'
            | 'Bandle City'
            | 'Bilgewater'
            | 'Demacia'
            | 'Freljord'
            | 'Icathia'
            | 'Ionia'
            | 'Ixtal'
            | 'Mount Targon'
            | 'Noxus'
            | 'Piltover'
            | 'Shadow Isles'
            | 'Shurima'
            | 'The Void'
            | 'Zaun'
            | 'Bird'
            | 'Bomb'
            | 'Cat'
            | 'Demon'
            | 'Device'
            | 'Dog'
            | 'Dragon'
            | 'Elite'
            | 'Equipment'
            | 'Fae'
            | 'Kathkan'
            | 'Mech'
            | 'Mystic'
            | 'Ninja'
            | 'Pirate'
            | 'Poro'
            | 'Recruit'
            | 'Sentinel'
            | 'Soldier'
            | 'Spider'
            | 'Spirit'
            | 'Trifarian'
            | 'Vastaya'
            | 'Warrior'
            | 'Wizard'
            | 'Yordle'
          >;
        }

        export interface EnergyCostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface EnergyCostUnionMember1 {
          min: number;
          max: number;
        }

        export interface MightCostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface MightCostUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface Drakerion {
      game: 'drakerion';
      /**
       * @default {}
       */
      filters?: Drakerion.Filters;
    }

    export namespace Drakerion {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        type?: Filters.Type;
        kingdom?: Filters.Kingdom;
        cost?: Filters.CostUnionMember0 | Filters.CostUnionMember1;
        attack?: Filters.AttackUnionMember0 | Filters.AttackUnionMember1;
        riposte?: Filters.RiposteUnionMember0 | Filters.RiposteUnionMember1;
        health?: Filters.HealthUnionMember0 | Filters.HealthUnionMember1;
        rangedAttack?: Filters.RangedAttackUnionMember0 | Filters.RangedAttackUnionMember1;
        prestige?: Filters.PrestigeUnionMember0 | Filters.PrestigeUnionMember1;
        nbTactic?: Filters.NbTacticUnionMember0 | Filters.NbTacticUnionMember1;
        nbSupply?: Filters.NbSupplyUnionMember0 | Filters.NbSupplyUnionMember1;
        goldGain?: Filters.GoldGainUnionMember0 | Filters.GoldGainUnionMember1;
        drawCount?: Filters.DrawCountUnionMember0 | Filters.DrawCountUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Rare' | 'Starter' | 'Unique' | 'Promo'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Gold' | 'Zarimoth'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Gold' | 'Zarimoth'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<'Character' | 'Attachment' | 'Event' | 'City' | 'Banner' | 'Maneuver'>;
        }

        export interface Kingdom {
          op: 'and' | 'or';
          values: Array<'Lokmar' | 'Gil Estel' | 'Wasteland' | 'Tyraslin' | 'Kartej' | 'Neutral'>;
        }

        export interface CostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostUnionMember1 {
          min: number;
          max: number;
        }

        export interface AttackUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AttackUnionMember1 {
          min: number;
          max: number;
        }

        export interface RiposteUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface RiposteUnionMember1 {
          min: number;
          max: number;
        }

        export interface HealthUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface HealthUnionMember1 {
          min: number;
          max: number;
        }

        export interface RangedAttackUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface RangedAttackUnionMember1 {
          min: number;
          max: number;
        }

        export interface PrestigeUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PrestigeUnionMember1 {
          min: number;
          max: number;
        }

        export interface NbTacticUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface NbTacticUnionMember1 {
          min: number;
          max: number;
        }

        export interface NbSupplyUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface NbSupplyUnionMember1 {
          min: number;
          max: number;
        }

        export interface GoldGainUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface GoldGainUnionMember1 {
          min: number;
          max: number;
        }

        export interface DrawCountUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface DrawCountUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface Cyberpunk {
      game: 'cyberpunk';
      /**
       * @default {}
       */
      filters?: Cyberpunk.Filters;
    }

    export namespace Cyberpunk {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        color?: Filters.Color;
        cardType?: Filters.CardType;
        classification?: Filters.Classification;
        keywords?: Filters.Keywords;
        cost?: Filters.CostUnionMember0 | Filters.CostUnionMember1;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        ram?: Filters.RAMUnionMember0 | Filters.RAMUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Secret' | 'Iconic' | 'Nova'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Red' | 'Blue' | 'Green' | 'Yellow'>;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Legend' | 'Unit' | 'Gear' | 'Program'>;
        }

        export interface Classification {
          op: 'and' | 'or';
          values: Array<
            | 'Arasaka'
            | 'Corpo'
            | 'Merc'
            | 'Doll'
            | 'Netrunner'
            | 'Ripperdoc'
            | 'Vehicle'
            | 'Drone'
            | 'Militech'
            | 'Zetatech'
            | 'Cyberware'
            | 'Weapon'
            | 'Plan'
            | 'Implant'
            | 'Tech'
            | 'Overclocking'
            | '6th Street'
            | 'Aldecado'
            | 'Animal'
            | 'Braindance'
            | 'Extreme'
            | 'Fixer'
            | 'Ganger'
            | 'Maelstrom'
            | "Maine's Crew"
            | 'Medtech'
            | 'Mox'
            | 'Mystic'
            | 'NCPD'
            | 'Nomad'
            | 'Quickhack'
            | 'Raffen Shiv'
            | 'Rocker'
            | 'Samurai'
            | 'Scavenger'
            | 'Techie'
            | 'Trauma Team'
            | 'Tyger Claws'
            | 'Valentino'
            | 'Voodoo Boys'
          >;
        }

        export interface Keywords {
          op: 'and' | 'or';
          values: Array<'Go Solo' | 'Blocker' | 'Play' | 'Attack' | 'Flip'>;
        }

        export interface CostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostUnionMember1 {
          min: number;
          max: number;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface RAMUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface RAMUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface PokMonJapan {
      game: 'pokemon-japan';
      /**
       * @default {}
       */
      filters?: PokMonJapan.Filters;
    }

    export namespace PokMonJapan {
      export interface Filters {
        cardType?: Filters.CardType;
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        variant?: Filters.Variant;
        pokemonTypes?: Filters.PokemonTypes;
        hp?: Filters.Hp;
        stage?: Filters.Stage;
        retreatCost?: Filters.RetreatCost;
      }

      export namespace Filters {
        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Pokemon' | 'Trainer' | 'Energy'>;
        }

        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'ACE_RARE'
            | 'AMAZING_RARE'
            | 'ART_RARE'
            | 'BLACK_WHITE_RARE'
            | 'CHARACTER_RARE'
            | 'CHARACTER_SUPER_RARE'
            | 'COMMON'
            | 'COMMON_HOLO'
            | 'DOUBLE_RARE'
            | 'HOLO_RARE'
            | 'HOLOFOIL'
            | 'HYPER_RARE'
            | 'KAGAYAKU'
            | 'MEGA_ATTACK_RARE'
            | 'MEGA_ULTRA_RARE'
            | 'NONE'
            | 'NORMAL'
            | 'PRISM_RARE'
            | 'PROMO'
            | 'RARE'
            | 'RARE_HOLO_LEGEND'
            | 'RARE_HOLO_LV_X'
            | 'SHINING'
            | 'SHINY_RARE'
            | 'SHINY_SECRET_RARE'
            | 'SPECIAL_ART_RARE'
            | 'SUPER_RARE'
            | 'SUPER_RARE_HOLO'
            | 'TRAINER_RARE'
            | 'TRIPLE_RARE'
            | 'ULTRA_RARE'
            | 'ULTRA_RARE_COMMON'
            | 'ULTRA_RARE_UNCOMMON'
            | 'UNCOMMON'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<'1st Edition' | 'Unlimited'>;
        }

        export interface PokemonTypes {
          op: 'and' | 'or';
          values: Array<
            | 'Colorless'
            | 'Darkness'
            | 'Dragon'
            | 'Fairy'
            | 'Fighting'
            | 'Fire'
            | 'Grass'
            | 'Lightning'
            | 'Metal'
            | 'Psychic'
            | 'Water'
          >;
        }

        export interface Hp {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Stage {
          op: 'and' | 'or';
          values: Array<
            | 'Baby'
            | 'Basic'
            | 'BREAK'
            | 'Fossil'
            | 'Legend'
            | 'LV_X'
            | 'MegaEX'
            | 'PrimalEX'
            | 'Restored'
            | 'Stage1'
            | 'Stage2'
            | 'V-UNION'
            | 'VMAX'
            | 'VMAXG'
            | 'VSTAR'
          >;
        }

        export interface RetreatCost {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface StarWarsUnlimited {
      game: 'swu';
      /**
       * @default {}
       */
      filters?: StarWarsUnlimited.Filters;
    }

    export namespace StarWarsUnlimited {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        cardType?: Filters.CardType;
        variant?: Filters.Variant;
        aspects?: Filters.Aspects;
        arenaType?: Filters.ArenaType;
        cost?: Filters.CostUnionMember0 | Filters.CostUnionMember1;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        hp?: Filters.HpUnionMember0 | Filters.HpUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Uncommon' | 'Rare' | 'Legendary' | 'Special'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Serialized' | 'Serialized Rose Gold' | 'Serialized Gold'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Serialized' | 'Serialized Rose Gold' | 'Serialized Gold'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<
            | 'Base'
            | 'Credit Token'
            | 'Event'
            | 'Force Token'
            | 'Leader'
            | 'Leader Unit'
            | 'Token'
            | 'Token Unit'
            | 'Token Upgrade'
            | 'Unit'
            | 'Upgrade'
          >;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Hyperspace' | 'Showcase' | 'Prestige'>;
        }

        export interface Aspects {
          op: 'and' | 'or';
          values: Array<'Aggression' | 'Command' | 'Cunning' | 'Heroism' | 'Vigilance' | 'Villainy'>;
        }

        export interface ArenaType {
          op: 'and' | 'or';
          values: Array<'Ground' | 'Space'>;
        }

        export interface CostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostUnionMember1 {
          min: number;
          max: number;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface HpUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface HpUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface ExampleGame {
      game: 'example-game';
      /**
       * @default {}
       */
      filters?: ExampleGame.Filters;
    }

    export namespace ExampleGame {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        color?: Filters.Color;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        cost?: Filters.Cost;
        power?: Filters.Power;
        toughness?: Filters.Toughness;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'common' | 'uncommon' | 'rare' | 'legendary'>;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'red' | 'blue' | 'green' | 'yellow' | 'purple'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'standard' | 'foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'standard' | 'foil'>;
        }

        export interface Cost {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Power {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface Toughness {
          op: '=' | '>' | '<';
          value: number;
        }
      }
    }

    export interface NarutoMythos {
      game: 'naruto-mythos';
      /**
       * @default {}
       */
      filters?: NarutoMythos.Filters;
    }

    export namespace NarutoMythos {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        variant?: Filters.Variant;
        cardType?: Filters.CardType;
        group?: Filters.Group;
        keywords?: Filters.Keywords;
        chakra?: Filters.ChakraUnionMember0 | Filters.ChakraUnionMember1;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        points?: Filters.PointsUnionMember0 | Filters.PointsUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Uncommon'
            | 'Rare'
            | 'Rare Art'
            | 'Secret'
            | 'Secret Variant'
            | 'Mythos'
            | 'Mythos Variant'
            | 'Legendary'
            | 'Chibi'
            | 'POP'
            | 'Shinobi'
            | 'Special'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Holographic' | 'Gold Foil' | 'Embossed'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil' | 'Holographic' | 'Gold Foil' | 'Embossed'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<'Full Art' | 'Alternate Art'>;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Character' | 'Attachment' | 'Mission'>;
        }

        export interface Group {
          op: 'and' | 'or';
          values: Array<'Leaf Village' | 'Akatsuki' | 'Independent' | 'Sand Village' | 'Sound Village'>;
        }

        export interface Keywords {
          op: 'and' | 'or';
          values: Array<
            | 'Academy'
            | 'Academy Student'
            | 'Armor'
            | 'Bomb'
            | 'Book'
            | 'Civilian'
            | 'Demon Brother'
            | 'Food'
            | 'Head of Clan'
            | 'Hokage'
            | 'Jutsu'
            | 'Kekkei Genkai'
            | 'Lair'
            | 'Landmark'
            | 'Location'
            | 'Medical Ninja'
            | 'Ninja Hound'
            | 'Ninja Pig'
            | 'Puppet'
            | 'Reanimation'
            | 'Rogue Ninja'
            | 'Sannin'
            | 'Scroll'
            | 'Situation'
            | 'Sound Four'
            | 'Sound Ninja'
            | 'Special Jonin'
            | 'Summon'
            | 'Taijutsu'
            | 'Tailed Beast'
            | 'Team 10'
            | 'Team 7'
            | 'Team 8'
            | 'Team Baki'
            | 'Team Dosu'
            | 'Team Guy'
            | 'Tool'
            | 'Village'
            | 'Village of Artisans'
            | 'Weapon'
          >;
        }

        export interface ChakraUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface ChakraUnionMember1 {
          min: number;
          max: number;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface PointsUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PointsUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface GrandArchive {
      game: 'grand-archive';
      /**
       * @default {}
       */
      filters?: GrandArchive.Filters;
    }

    export namespace GrandArchive {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        variant?: Filters.Variant;
        languages?: Filters.Languages;
        element?: Filters.Element;
        cardType?: Filters.CardType;
        cardClass?: Filters.CardClass;
        costType?: Filters.CostType;
        costValue?: Filters.CostValueUnionMember0 | Filters.CostValueUnionMember1;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        life?: Filters.LifeUnionMember0 | Filters.LifeUnionMember1;
        durability?: Filters.DurabilityUnionMember0 | Filters.DurabilityUnionMember1;
        level?: Filters.LevelUnionMember0 | Filters.LevelUnionMember1;
        speed?: Filters.Speed;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Uncommon'
            | 'Rare'
            | 'Super Rare'
            | 'Ultra Rare'
            | 'Promotional Rare'
            | 'Collector Super Rare'
            | 'Collector Ultra Rare'
            | 'Collector Promo Rare'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<'Curio Foil' | 'Quicksilver Foil'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Element {
          op: 'and' | 'or';
          values: Array<
            | 'Arcane'
            | 'Astra'
            | 'Crux'
            | 'Exalted'
            | 'Exia'
            | 'Fire'
            | 'Luxem'
            | 'Neos'
            | 'Norm'
            | 'Tera'
            | 'Umbra'
            | 'Water'
            | 'Wind'
          >;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<
            | 'Action'
            | 'Ally'
            | 'Attack'
            | 'Champion'
            | 'Domain'
            | 'Greater Boon'
            | 'Item'
            | 'Lesser Boon'
            | 'Mastery'
            | 'Phantasia'
            | 'Regalia'
            | 'Status'
            | 'Token'
            | 'Unique'
            | 'Weapon'
          >;
        }

        export interface CardClass {
          op: 'and' | 'or';
          values: Array<
            | 'Anomaly'
            | 'Assassin'
            | 'Cleric'
            | 'Guardian'
            | 'Mage'
            | 'Ranger'
            | 'Spirit'
            | 'Tamer'
            | 'Warrior'
          >;
        }

        export interface CostType {
          op: 'and' | 'or';
          values: Array<'Memory' | 'Reserve' | 'None'>;
        }

        export interface CostValueUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostValueUnionMember1 {
          min: number;
          max: number;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface LifeUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface LifeUnionMember1 {
          min: number;
          max: number;
        }

        export interface DurabilityUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface DurabilityUnionMember1 {
          min: number;
          max: number;
        }

        export interface LevelUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface LevelUnionMember1 {
          min: number;
          max: number;
        }

        export interface Speed {
          op: 'and' | 'or';
          values: Array<'Fast' | 'Slow'>;
        }
      }
    }

    export interface EchoesOfAstra {
      game: 'eoa';
      /**
       * @default {}
       */
      filters?: EchoesOfAstra.Filters;
    }

    export namespace EchoesOfAstra {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        affinity?: Filters.Affinity;
        cardType?: Filters.CardType;
        subtypes?: Filters.Subtypes;
        variant?: Filters.Variant;
        supplyCost?: Filters.SupplyCostUnionMember0 | Filters.SupplyCostUnionMember1;
        influence?: Filters.InfluenceUnionMember0 | Filters.InfluenceUnionMember1;
        attack?: Filters.AttackUnionMember0 | Filters.AttackUnionMember1;
        health?: Filters.HealthUnionMember0 | Filters.HealthUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Uncommon' | 'Rare' | 'Legendary'>;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Affinity {
          op: 'and' | 'or';
          values: Array<'Solara' | 'Lux' | 'Terra' | 'Caelum' | 'Nox' | 'Neutral'>;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Unit' | 'Tactic' | 'Territory' | 'Item'>;
        }

        export interface Subtypes {
          op: 'and' | 'or';
          values: Array<
            | 'Renowned'
            | 'Human'
            | 'Equipment'
            | 'Vampire'
            | 'Counter'
            | 'Sylvan'
            | 'Fenrir'
            | 'Vehicle'
            | 'Beast'
            | 'Demon'
            | 'Dragon'
            | 'Dragonkin'
            | 'Leporin'
            | 'Kitsune'
            | 'Automaton'
            | 'Undead'
            | 'Avian'
            | 'Nekora'
            | 'Angel'
            | 'Drone'
            | 'Primal'
            | 'Monster'
            | 'Plant'
            | 'Territory'
          >;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<'Normal' | 'Serialized' | 'Framebreak' | 'Signature'>;
        }

        export interface SupplyCostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface SupplyCostUnionMember1 {
          min: number;
          max: number;
        }

        export interface InfluenceUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface InfluenceUnionMember1 {
          min: number;
          max: number;
        }

        export interface AttackUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AttackUnionMember1 {
          min: number;
          max: number;
        }

        export interface HealthUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface HealthUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface DragonBallSuperFusionWorld {
      game: 'dbs-fusion';
      /**
       * @default {}
       */
      filters?: DragonBallSuperFusionWorld.Filters;
    }

    export namespace DragonBallSuperFusionWorld {
      export interface Filters {
        name?: Filters.Name;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        rarity?: Filters.Rarity;
        color?: Filters.Color;
        type?: Filters.Type;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        comboPower?: Filters.ComboPowerUnionMember0 | Filters.ComboPowerUnionMember1;
        energyCost?: Filters.EnergyCostUnionMember0 | Filters.EnergyCostUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Holofoil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Holofoil'>;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            'leader' | 'common' | 'uncommon' | 'rare' | 'super_rare' | 'secret_rare' | 'promo' | 'none'
          >;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Red' | 'Blue' | 'Green' | 'Yellow' | 'Black'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<'Leader' | 'Battle' | 'Extra' | 'Energy Marker' | 'Code Card'>;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface ComboPowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface ComboPowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface EnergyCostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface EnergyCostUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface DragonBallSuperMasters {
      game: 'dbs-masters';
      /**
       * @default {}
       */
      filters?: DragonBallSuperMasters.Filters;
    }

    export namespace DragonBallSuperMasters {
      export interface Filters {
        name?: Filters.Name;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        rarity?: Filters.Rarity;
        color?: Filters.Color;
        type?: Filters.Type;
        era?: Filters.Era;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        comboPower?: Filters.ComboPowerUnionMember0 | Filters.ComboPowerUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Foil'>;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'common'
            | 'uncommon'
            | 'rare'
            | 'super_rare'
            | 'special_rare'
            | 'special_leader_rare'
            | 'concept_rare'
            | 'god_rare'
            | 'secret_rare'
            | 'starter_rare'
            | 'campaign_rare'
            | 'expansion_rare'
            | 'promo'
            | 'giant_force_rare'
            | 'dragon_ball_rare'
            | 'duo_power_rare'
            | 'iconic_attack_rare'
            | 'destroyer_and_angel_rare'
            | 'infinite_saiyan_rare'
            | 'son_gohan_rare'
            | 'reboot_leader_rare'
            | 'noble_hero_rare'
            | 'ignoble_villain_rare'
            | 'destruction_rare'
            | 'special_rare_signature'
            | 'feature_rare'
            | 'token'
            | 'merit'
            | 'none'
          >;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Red' | 'Blue' | 'Green' | 'Yellow' | 'Black' | 'White'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<
            | 'Leader'
            | 'Battle'
            | 'Extra'
            | 'Z-Battle'
            | 'Z-Unison'
            | 'Z-Extra'
            | 'Z-Leader'
            | 'Unison'
            | 'Token'
            | 'Energy Marker'
          >;
        }

        export interface Era {
          op: 'and' | 'or';
          values: Array<
            | 'young_son_goku_saga'
            | 'pilaf_saga'
            | 'fortuneteller_baba_saga'
            | 'king_piccolo_saga'
            | 'saiyan_saga'
            | 'frieza_saga'
            | 'garlic_jr_saga'
            | 'android_13_saga'
            | 'android_cell_saga'
            | 'world_martial_arts_tournament_saga'
            | 'majin_buu_saga'
            | 'evil_wizard_babidi_saga'
            | 'battle_of_gods_saga'
            | 'resurrection_f_saga'
            | 'universe_survival_saga'
            | 'future_trunks_saga'
            | 'dbs_broly_saga'
            | 'dbs_super_hero_saga'
            | 'daima_saga'
            | 'dark_empire_saga'
            | 'dark_demon_realm_saga'
            | 'prison_planet_saga'
            | 'shadow_dragon_saga'
            | 'black_star_dragon_ball_saga'
            | 'baby_saga'
            | 'super_17_saga'
            | 'broly_saga'
            | 'cooler_saga'
            | 'meta_cooler_saga'
            | 'bardock_saga'
            | 'turles_saga'
            | 'lord_slug_saga'
            | 'boujack_saga'
            | 'janemba_saga'
            | 'hirudegarn_saga'
            | 'champa_saga'
            | 'another_world_budokai_saga'
            | 'dr_uiro_saga'
            | 'the_path_to_power_saga'
            | 'chilled_saga'
            | 'hatchiyack_saga'
            | 'mystical_adventure_saga'
            | 'galactic_patrolman_saga'
            | 'curse_of_the_blood_rubies_saga'
            | 'sleeping_princess_in_devils_castle_saga'
            | 'dragon_ball_minus_saga'
            | 'special'
          >;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface ComboPowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface ComboPowerUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface GundamCardGame {
      game: 'gundam';
      /**
       * @default {}
       */
      filters?: GundamCardGame.Filters;
    }

    export namespace GundamCardGame {
      export interface Filters {
        name?: Filters.Name;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        rarity?: Filters.Rarity;
        color?: Filters.Color;
        type?: Filters.Type;
        level?: Filters.LevelUnionMember0 | Filters.LevelUnionMember1;
        cost?: Filters.CostUnionMember0 | Filters.CostUnionMember1;
        attackPoints?: Filters.AttackPointsUnionMember0 | Filters.AttackPointsUnionMember1;
        hitPoints?: Filters.HitPointsUnionMember0 | Filters.HitPointsUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Holofoil'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Holofoil'>;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'common'
            | 'common_plus'
            | 'common_double_plus'
            | 'uncommon'
            | 'uncommon_plus'
            | 'rare'
            | 'rare_plus'
            | 'legend_rare'
            | 'legend_rare_plus'
            | 'legend_rare_double_plus'
            | 'promo'
          >;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Blue' | 'Green' | 'Red' | 'White' | 'Purple'>;
        }

        export interface Type {
          op: 'and' | 'or';
          values: Array<'Unit' | 'Pilot' | 'Command' | 'Base' | 'Resource' | 'EX Base' | 'EX Resource'>;
        }

        export interface LevelUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface LevelUnionMember1 {
          min: number;
          max: number;
        }

        export interface CostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostUnionMember1 {
          min: number;
          max: number;
        }

        export interface AttackPointsUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AttackPointsUnionMember1 {
          min: number;
          max: number;
        }

        export interface HitPointsUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface HitPointsUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface ChronoCore {
      game: 'chrono-core';
      /**
       * @default {}
       */
      filters?: ChronoCore.Filters;
    }

    export namespace ChronoCore {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        variant?: Filters.Variant;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        cardType?: Filters.CardType;
        subtype?: Filters.Subtype;
        chassisType?: Filters.ChassisType;
        traits?: Filters.Traits;
        damageType?: Filters.DamageType;
        realm?: Filters.Realm;
        equipRequirements?: Filters.EquipRequirements;
        mkValue?: Filters.MkValue;
        timingRestrictions?: Filters.TimingRestrictions;
        keywords?: Filters.Keywords;
        origins?: Filters.Origins;
        maxShieldValue?: Filters.MaxShieldValueUnionMember0 | Filters.MaxShieldValueUnionMember1;
        maxLifeValue?: Filters.MaxLifeValueUnionMember0 | Filters.MaxLifeValueUnionMember1;
        coreCost?: Filters.CoreCostUnionMember0 | Filters.CoreCostUnionMember1;
        damageValue?: Filters.DamageValueUnionMember0 | Filters.DamageValueUnionMember1;
        chargeValue?: Filters.ChargeValueUnionMember0 | Filters.ChargeValueUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<'Common' | 'Uncommon' | 'Rare' | 'Super Rare' | 'Secret' | 'Promo'>;
        }

        export interface Variant {
          op: 'and' | 'or';
          values: Array<
            | 'Normal'
            | 'Immersive Art'
            | 'Serialized'
            | 'Artist Signature'
            | 'Circuitry'
            | 'Early Adopter'
            | 'Participant'
            | 'Rilynn Art'
            | 'Top 4'
            | 'Top 8'
            | 'Winner'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Holographic'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard' | 'Holographic'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Configuration' | 'Core' | 'Equipment' | 'Gem' | 'Pilot' | 'Support' | 'Weapon'>;
        }

        export interface Subtype {
          op: 'and' | 'or';
          values: Array<
            | 'Auxiliary'
            | 'Gauntlets'
            | 'Greaves'
            | 'One-Handed Melee'
            | 'One-Handed Ranged'
            | 'One-Handed Shield'
            | 'Two-Handed Melee'
            | 'Two-Handed Ranged'
            | 'Visor'
          >;
        }

        export interface ChassisType {
          op: 'and' | 'or';
          values: Array<'Lightweight' | 'Midweight' | 'Heavyweight'>;
        }

        export interface Traits {
          op: 'and' | 'or';
          values: Array<'Gadget' | 'Wildcard'>;
        }

        export interface DamageType {
          op: 'and' | 'or';
          values: Array<'Ballistic' | 'Beam' | 'Plasma' | 'Strike'>;
        }

        export interface Realm {
          op: 'and' | 'or';
          values: Array<'Artifice' | 'Castra' | 'Nekris' | 'Umbra'>;
        }

        export interface EquipRequirements {
          op: 'and' | 'or';
          values: Array<
            | 'All Slots'
            | 'Auxiliary'
            | 'Equipment'
            | 'Gauntlets'
            | 'Greaves'
            | 'One-Handed Melee'
            | 'One-Handed Ranged'
            | 'One-Handed Shield'
            | 'Two-Handed Melee'
            | 'Two-Handed Ranged'
            | 'Visor'
            | 'Weapons'
          >;
        }

        export interface MkValue {
          op: 'and' | 'or';
          values: Array<'MKI' | 'MKII' | 'MKIII' | 'MKIV'>;
        }

        export interface TimingRestrictions {
          op: 'and' | 'or';
          values: Array<
            | 'Active Main'
            | 'Beginning of Turn'
            | 'Counter Attack'
            | 'Counter Play'
            | 'On Attack'
            | 'On Overclock'
            | 'On Play'
            | 'On Reveal'
            | 'On Scrap'
            | 'Overclock'
          >;
        }

        export interface Keywords {
          op: 'and' | 'or';
          values: Array<
            | 'Cloaking'
            | 'Data Storm'
            | 'Datamine'
            | 'Decoding'
            | 'Feedback Loop'
            | 'Firewall'
            | 'Lockout'
            | 'Optimization Protocol'
            | 'Overshield'
            | 'Power Burst'
            | 'Quantum Blow'
            | 'Reconfigure'
            | 'Regenerate'
            | 'Reinforce'
            | 'Renew'
            | 'Rootkit'
            | 'Scrapheap'
            | 'Shockwave'
            | 'Short Circuit'
            | 'Siphon'
            | 'System Override'
            | 'System Reboot'
            | 'Virus'
            | 'Worm'
          >;
        }

        export interface Origins {
          op: 'and' | 'or';
          values: Array<
            | 'Boxtopper'
            | 'Chrono Core Crew'
            | 'Gen Con'
            | 'Houston Premier Event'
            | 'Kickstarter Exclusive'
            | 'Release Event Kit'
          >;
        }

        export interface MaxShieldValueUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface MaxShieldValueUnionMember1 {
          min: number;
          max: number;
        }

        export interface MaxLifeValueUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface MaxLifeValueUnionMember1 {
          min: number;
          max: number;
        }

        export interface CoreCostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CoreCostUnionMember1 {
          min: number;
          max: number;
        }

        export interface DamageValueUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface DamageValueUnionMember1 {
          min: number;
          max: number;
        }

        export interface ChargeValueUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface ChargeValueUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface PalworldTcg {
      game: 'palworld';
      /**
       * @default {}
       */
      filters?: PalworldTcg.Filters;
    }

    export namespace PalworldTcg {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        cardKind?: Filters.CardKind;
        cardKindSub?: Filters.CardKindSub;
        color?: Filters.Color;
        types?: Filters.Types;
        aptitudes?: Filters.Aptitudes;
        cost?: Filters.CostUnionMember0 | Filters.CostUnionMember1;
        power?: Filters.PowerUnionMember0 | Filters.PowerUnionMember1;
        attack?: Filters.AttackUnionMember0 | Filters.AttackUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Uncommon'
            | 'Rare'
            | 'Double Rare'
            | 'Super Rare'
            | 'Special'
            | 'Super Special'
            | 'Over Super Rare'
            | 'Trial Deck'
            | 'Trial Deck Rare'
            | 'Trial Deck Special'
            | 'Trial Deck Super Rare'
            | 'Promo'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface CardKind {
          op: 'and' | 'or';
          values: Array<'Pal' | 'Event' | 'Gear' | 'Soul' | 'Structure'>;
        }

        export interface CardKindSub {
          op: 'and' | 'or';
          values: Array<'Normal Pal' | 'Lucky Pal'>;
        }

        export interface Color {
          op: 'and' | 'or';
          values: Array<'Red' | 'Blue' | 'Green' | 'Purple' | 'Colorless'>;
        }

        export interface Types {
          op: 'and' | 'or';
          values: Array<
            'Neutral' | 'Fire' | 'Water' | 'Electric' | 'Grass' | 'Dark' | 'Dragon' | 'Ground' | 'Ice'
          >;
        }

        export interface Aptitudes {
          op: 'and' | 'or';
          values: Array<
            | 'Harvesting'
            | 'Crafting'
            | 'Collecting'
            | 'Transporting'
            | 'Kindling'
            | 'Cooling'
            | 'Electricity'
            | 'Farming'
          >;
        }

        export interface CostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface CostUnionMember1 {
          min: number;
          max: number;
        }

        export interface PowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface PowerUnionMember1 {
          min: number;
          max: number;
        }

        export interface AttackUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AttackUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface AzukiTcg {
      game: 'azuki';
      /**
       * @default {}
       */
      filters?: AzukiTcg.Filters;
    }

    export namespace AzukiTcg {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        element?: Filters.Element;
        category?: Filters.Category;
        ikzCost?: Filters.IkzCostUnionMember0 | Filters.IkzCostUnionMember1;
        attack?: Filters.AttackUnionMember0 | Filters.AttackUnionMember1;
        health?: Filters.HealthUnionMember0 | Filters.HealthUnionMember1;
        gatePower?: Filters.GatePowerUnionMember0 | Filters.GatePowerUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            | 'Common'
            | 'Uncommon'
            | 'Rare'
            | 'Super Rare'
            | 'Super Rare ★'
            | 'Super Rare ★★'
            | 'Leader'
            | 'Leader ★'
            | 'Leader ★★'
            | 'Gate'
            | 'Gate ★'
            | 'IKZ'
            | 'IKZ ★'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface Element {
          op: 'and' | 'or';
          values: Array<'Neutral' | 'Water' | 'Lightning' | 'Earth' | 'Fire'>;
        }

        export interface Category {
          op: 'and' | 'or';
          values: Array<'Entity' | 'Spell' | 'Weapon' | 'Leader' | 'Gate' | 'IKZ'>;
        }

        export interface IkzCostUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface IkzCostUnionMember1 {
          min: number;
          max: number;
        }

        export interface AttackUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AttackUnionMember1 {
          min: number;
          max: number;
        }

        export interface HealthUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface HealthUnionMember1 {
          min: number;
          max: number;
        }

        export interface GatePowerUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface GatePowerUnionMember1 {
          min: number;
          max: number;
        }
      }
    }

    export interface DreamlandTcg {
      game: 'dreamland';
      /**
       * @default {}
       */
      filters?: DreamlandTcg.Filters;
    }

    export namespace DreamlandTcg {
      export interface Filters {
        name?: Filters.Name;
        rarity?: Filters.Rarity;
        finish?: Filters.Finish;
        finishes?: Filters.Finishes;
        languages?: Filters.Languages;
        cardType?: Filters.CardType;
        cardClass?: Filters.CardClass;
        abilityType?: Filters.AbilityType;
        rank?: Filters.Rank;
        aura?: Filters.AuraUnionMember0 | Filters.AuraUnionMember1;
        force?: Filters.ForceUnionMember0 | Filters.ForceUnionMember1;
        comboBonus?: Filters.ComboBonusUnionMember0 | Filters.ComboBonusUnionMember1;
      }

      export namespace Filters {
        export interface Name {
          value: string;
        }

        export interface Rarity {
          op: 'and' | 'or';
          values: Array<
            'Banale' | 'Peu banale' | "Kibrill'" | 'Crazy' | 'Dream' | 'Promo' | 'Initiation' | 'Winner'
          >;
        }

        export interface Finish {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Finishes {
          op: 'and' | 'or';
          values: Array<'Standard'>;
        }

        export interface Languages {
          op: 'and' | 'or';
          values: Array<
            | 'en'
            | 'fr'
            | 'de'
            | 'it'
            | 'es'
            | 'nl'
            | 'pl'
            | 'grc'
            | 'ar'
            | 'zh-Hans'
            | 'zh-Hant'
            | 'zh-cn'
            | 'he'
            | 'ja'
            | 'ko'
            | 'th'
            | 'id'
            | 'la'
            | 'art-x-phyrexian'
            | 'pt-BR'
            | 'pt-PT'
            | 'ru'
            | 'sa'
            | 'cs'
            | 'hu'
          >;
        }

        export interface CardType {
          op: 'and' | 'or';
          values: Array<'Perso' | 'Kick' | 'Soutien' | 'Lieu'>;
        }

        export interface CardClass {
          op: 'and' | 'or';
          values: Array<'Voyageur' | 'Créature'>;
        }

        export interface AbilityType {
          op: 'and' | 'or';
          values: Array<'Capacité' | 'Dégât'>;
        }

        export interface Rank {
          op: 'and' | 'or';
          values: Array<'B' | 'M' | 'S' | 'Star'>;
        }

        export interface AuraUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface AuraUnionMember1 {
          min: number;
          max: number;
        }

        export interface ForceUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface ForceUnionMember1 {
          min: number;
          max: number;
        }

        export interface ComboBonusUnionMember0 {
          op: '=' | '>' | '<';
          value: number;
        }

        export interface ComboBonusUnionMember1 {
          min: number;
          max: number;
        }
      }
    }
  }
}

export interface BulkOperationExportResponse {
  /**
   * The export job, queued for processing. Poll `GET /v1/inventory/bulk/jobs/{jobId}` with its `id`.
   */
  job: BulkOperationExportResponse.Job;
}

export namespace BulkOperationExportResponse {
  export interface Job {
    /**
     * The job's identifier. Pass it to `GET /v1/inventory/bulk/jobs/{jobId}` to poll for progress and results.
     */
    id: string;
    /**
     * Whether this job is an `import`, an `export` or a bulk `edit` started with `POST /v1/inventory/bulk/edit/apply`.
     */
    kind: 'import' | 'export' | 'edit';
    /**
     * Where the job stands: `pending` (queued, not started), `processing` (running), `completed` (finished — results are ready), or `failed` (stopped before finishing; see `errorMessage`).
     */
    status: 'pending' | 'processing' | 'completed' | 'failed';
    /**
     * The file format the job reads or writes: `json` or `csv`. `null` on bulk edit jobs, which use no file.
     */
    format: 'json' | 'csv' | null;
    /**
     * Import jobs: `upsert` or `replace`. `null` on export and bulk edit jobs.
     */
    mode: 'upsert' | 'replace' | null;
    /**
     * Row tallies, updated while the job runs. `null` until processing starts.
     */
    counts: Job.Counts | null;
    /**
     * How far along the job is, from 0 to 100.
     * @minimum 0
     * @maximum 100
     */
    progress: number | null;
    /**
     * Why the job failed, when `status` is `failed`. `null` otherwise. Individual row failures do not fail the job — they go to the error report instead.
     */
    errorMessage: string | null;
    /**
     * Export jobs: a temporary link to the generated file once the job completes. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` until then, and always `null` on import jobs.
     */
    downloadUrl: string | null;
    /**
     * Import and bulk edit jobs: a temporary link to a JSON report listing every failed row (`row` index, `code`, `message`; bulk edits also name the `inventoryId`) once the job completes with failures. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` when every row succeeded.
     */
    errorReportUrl: string | null;
    /**
     * When the job's files (export file, error report) are deleted — 7 days after completion. `null` while the job is still running.
     * @format date-time
     */
    expiresAt: OffersAPI.DateString | null;
    /**
     * When the job was created.
     * @format date-time
     */
    createdAt: string;
  }

  export namespace Job {
    export interface Counts {
      /**
       * How many rows the job covers. For a bulk edit, the number of lines the confirmed preview matched.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      total: number;
      /**
       * How many rows were processed successfully so far.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      succeeded: number;
      /**
       * How many rows failed so far. Failed import rows are listed in the error report at `errorReportUrl`.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      failed: number;
      /**
       * Bulk edits only: lines left unchanged because they were sold, removed or changed after the preview, could not take the change, or already had the new value. `succeeded + failed + skipped` equals `total` once the job completes. Absent on imports and exports.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      skipped?: number;
    }
  }
}

export interface BulkOperationUpdateParams {
  /**
   * The changes to apply — between 1 and 200 items per call.
   * @minItems 1
   * @maxItems 200
   */
  items: Array<BulkOperationUpdateParams.Item>;
}

export namespace BulkOperationUpdateParams {
  export interface Item {
    /**
     * The inventory line to change, by its identifier. Each item names its line with either `inventoryId` or `customId` — exactly one of the two.
     * @minLength 1
     */
    inventoryId?: string;
    /**
     * The inventory line to change, by your own identifier. Each item names its line with either `inventoryId` or `customId` — exactly one of the two.
     * @minLength 1
     * @maxLength 255
     */
    customId?: LinesAPI.CustomID;
    /**
     * Quantity change: `{"set": n}` replaces the quantity, `{"adjust": n}` adds or removes cards — one or the other, never both. A change that would leave zero or fewer cards is rejected — use `DELETE /v1/inventory/{inventoryId}` to remove a line.
     */
    quantity?: Item.QuantityUnionMember0 | Item.QuantityUnionMember1;
    /**
     * New condition: `NM`, `LP`, `MP`, `HP`, or `DMG`.
     */
    condition?: PricingAPI.CardCondition;
    /**
     * New language, as a two-letter code, e.g. `en`.
     * @minLength 1
     */
    language?: string;
    /**
     * New finish, e.g. `Standard`, `Foil`, `Reverse Holo`.
     */
    finish?:
      | 'Standard'
      | 'Foil'
      | 'Rainbow'
      | 'Gold'
      | 'Rainbow Foil'
      | 'Cold Foil'
      | 'Gold Foil'
      | 'Etched'
      | 'Signed'
      | 'Reverse Holo'
      | 'Blast Foil Rainbow'
      | 'Bubbles Foil'
      | 'Cracked Ice Foil'
      | 'Galaxy Foil'
      | 'Glitter Foil'
      | 'Multi Sideline Foil'
      | 'Rainbow Solid Texture Stamp'
      | 'Star Foil'
      | 'Surge Foil'
      | 'Full Art Gold Sign'
      | 'Depth Lenticular'
      | 'Flip Lenticular'
      | 'Lenticular'
      | 'Zarimoth'
      | 'Serialized'
      | 'Serialized Rose Gold'
      | 'Serialized Gold'
      | 'Holographic'
      | 'Embossed'
      | 'Holofoil'
      | 'Gold Stamp';
    /**
     * New free-text note for the line, shown to buyers on your Marketplace listing. Pass `null` to remove it.
     * @maxLength 2000
     */
    comment?: InventoryComment | null;
    /**
     * New private note for the line, visible only to you. Pass `null` to remove it.
     * @maxLength 2000
     */
    notes?: string | null;
    /**
     * The location for this line, by name. Must match one of your existing locations. Pass `null` to move the line to no location.
     * @minLength 1
     * @maxLength 100
     */
    location?: string | null;
    /**
     * How to change the line's tags: `{"set": [...]}` replaces the whole set (`{"set": []}` clears them), `{"add": [...]}` adds without removing others, `{"remove": [...]}` removes only the ones you name. Choose exactly one. Every name must match one of your existing tags.
     */
    tags?: Item.TagsUnionMember0 | Item.TagsUnionMember1 | Item.TagsUnionMember2;
    /**
     * Put the line up for sale on the Marketplace at this price, or change the price of a line that is already for sale. Pass `null` to take the line off sale. With `count`, only those cards take the new listing.
     */
    listing?: Item.Listing | null;
    /**
     * Apply the attribute changes to only this many cards. When `count` is lower than the line's quantity, the line splits: `count` cards take the changes, the rest stays unchanged. Needs at least one attribute change and cannot be combined with `quantity`.
     * @minimum 1
     * @maximum 9007199254740991
     */
    count?: number;
  }

  export namespace Item {
    export interface QuantityUnionMember0 {
      /**
       * The line's new total quantity.
       * @minimum 1
       * @maximum 9007199254740991
       */
      set: number;
    }

    export interface QuantityUnionMember1 {
      /**
       * Cards to add (positive) or remove (negative).
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      adjust: number;
    }

    export interface TagsUnionMember0 {
      /**
       * Replace the line's tags with exactly these. Send `[]` to remove all tags.
       * @maxItems 50
       */
      set: Array<string>;
    }

    export interface TagsUnionMember1 {
      /**
       * Add these tags to the line, keeping the ones it already has.
       * @minItems 1
       * @maxItems 50
       */
      add: Array<string>;
    }

    export interface TagsUnionMember2 {
      /**
       * Remove these tags from the line, leaving the ones you don't list.
       * @minItems 1
       * @maxItems 50
       */
      remove: Array<string>;
    }

    export interface Listing {
      /**
       * The per-card price. The currency must match your seller currency.
       */
      price: Listing.Price;
    }

    export namespace Listing {
      export interface Price {
        /**
         * Decimal amount in the currency's major unit (e.g. `5.23` for €5.23). 2 decimal places for EUR/USD/GBP/CHF/CAD/AUD.
         */
        amount: number;
        currency: 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF' | 'SEK' | 'DKK' | 'NOK' | 'PLN' | 'HUF';
      }
    }
  }
}

export interface BulkOperationUpdateResponse {
  /**
   * One result per item you sent, in the same order. `status` is `ok` when the item's changes were applied and `error` when the item was rejected.
   */
  results: Array<BulkOperationUpdateResponse.UnionMember0 | BulkOperationUpdateResponse.UnionMember1>;
}

export namespace BulkOperationUpdateResponse {
  export interface UnionMember0 {
    /**
     * The position of the item in the `items` array you sent, starting at 0.
     * @minimum -9007199254740991
     * @maximum 9007199254740991
     */
    index: number;
    /**
     * The item's changes were applied.
     */
    status: 'ok';
    /**
     * The identifier of the line the item changed. When the item named its line by `customId`, this is the matching line's identifier.
     */
    inventoryId: string;
  }

  export interface UnionMember1 {
    /**
     * The position of the item in the `items` array you sent, starting at 0.
     * @minimum -9007199254740991
     * @maximum 9007199254740991
     */
    index: number;
    /**
     * The item was rejected.
     */
    status: 'error';
    /**
     * Why the item was rejected. `NOT_FOUND`: no live line of yours matches the item's `inventoryId` or `customId`. `INSUFFICIENT_QUANTITY`: the quantity change would leave zero or fewer cards. `INVALID_COUNT`: `count` is higher than the line's quantity. `INVALID_ITEM`: the item's fields cannot be applied together, or another item in the call already changes the same line (the reason is in `data`). `INVALID_FINISH`: the product does not exist in this finish. `INVALID_LANGUAGE`: the product does not exist in this language. `LOCATION_NOT_FOUND`: the `location` name matches none of your locations. `TAG_NOT_FOUND`: a `tags` name matches none of your tags. `SELLER_ACCOUNT_NOT_ACTIVE`: the item sets a `listing` on a line that is not for sale, and your seller account is suspended or banned. `CURRENCY_MISMATCH`: the `listing` price is not in your seller currency (`data` carries the `provided` and `expected` currencies). `UNRELEASED_SEALED_PRO_ONLY`: the item sets a `listing` on a line that is not for sale and you are not a pro seller: only pro sellers list a sealed product whose set is not released yet; it sells as a pre-order shipping on the release date. Changing the price or quantity of a line already for sale is never refused.
     */
    code:
      | 'NOT_FOUND'
      | 'INSUFFICIENT_QUANTITY'
      | 'INVALID_COUNT'
      | 'INVALID_ITEM'
      | 'INVALID_FINISH'
      | 'INVALID_LANGUAGE'
      | 'LOCATION_NOT_FOUND'
      | 'TAG_NOT_FOUND'
      | 'SELLER_ACCOUNT_NOT_ACTIVE'
      | 'CURRENCY_MISMATCH'
      | 'UNRELEASED_SEALED_PRO_ONLY';
    /**
     * The values that caused the rejection, e.g. the line's available quantity.
     */
    data: Record<string, string | number>;
  }
}

export interface BulkOperationRetrieveJobResponse {
  job: BulkOperationRetrieveJobResponse.Job;
}

export namespace BulkOperationRetrieveJobResponse {
  export interface Job {
    /**
     * The job's identifier. Pass it to `GET /v1/inventory/bulk/jobs/{jobId}` to poll for progress and results.
     */
    id: string;
    /**
     * Whether this job is an `import`, an `export` or a bulk `edit` started with `POST /v1/inventory/bulk/edit/apply`.
     */
    kind: 'import' | 'export' | 'edit';
    /**
     * Where the job stands: `pending` (queued, not started), `processing` (running), `completed` (finished — results are ready), or `failed` (stopped before finishing; see `errorMessage`).
     */
    status: 'pending' | 'processing' | 'completed' | 'failed';
    /**
     * The file format the job reads or writes: `json` or `csv`. `null` on bulk edit jobs, which use no file.
     */
    format: 'json' | 'csv' | null;
    /**
     * Import jobs: `upsert` or `replace`. `null` on export and bulk edit jobs.
     */
    mode: 'upsert' | 'replace' | null;
    /**
     * Row tallies, updated while the job runs. `null` until processing starts.
     */
    counts: Job.Counts | null;
    /**
     * How far along the job is, from 0 to 100.
     * @minimum 0
     * @maximum 100
     */
    progress: number | null;
    /**
     * Why the job failed, when `status` is `failed`. `null` otherwise. Individual row failures do not fail the job — they go to the error report instead.
     */
    errorMessage: string | null;
    /**
     * Export jobs: a temporary link to the generated file once the job completes. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` until then, and always `null` on import jobs.
     */
    downloadUrl: string | null;
    /**
     * Import and bulk edit jobs: a temporary link to a JSON report listing every failed row (`row` index, `code`, `message`; bulk edits also name the `inventoryId`) once the job completes with failures. The link stops working 15 minutes after it was issued — fetch the job again for a fresh one. `null` when every row succeeded.
     */
    errorReportUrl: string | null;
    /**
     * When the job's files (export file, error report) are deleted — 7 days after completion. `null` while the job is still running.
     * @format date-time
     */
    expiresAt: OffersAPI.DateString | null;
    /**
     * When the job was created.
     * @format date-time
     */
    createdAt: string;
  }

  export namespace Job {
    export interface Counts {
      /**
       * How many rows the job covers. For a bulk edit, the number of lines the confirmed preview matched.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      total: number;
      /**
       * How many rows were processed successfully so far.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      succeeded: number;
      /**
       * How many rows failed so far. Failed import rows are listed in the error report at `errorReportUrl`.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      failed: number;
      /**
       * Bulk edits only: lines left unchanged because they were sold, removed or changed after the preview, could not take the change, or already had the new value. `succeeded + failed + skipped` equals `total` once the job completes. Absent on imports and exports.
       * @minimum -9007199254740991
       * @maximum 9007199254740991
       */
      skipped?: number;
    }
  }
}
export declare namespace BulkOperations {
  export {
    type InventoryLabelFilter as InventoryLabelFilter,
    type InventoryComment as InventoryComment,
    type BulkOperationImportResponse as BulkOperationImportResponse,
    type BulkOperationImportCardmarketResponse as BulkOperationImportCardmarketResponse,
    type BulkOperationImportTcgplayerResponse as BulkOperationImportTcgplayerResponse,
    type BulkOperationImportTcgPowerToolsResponse as BulkOperationImportTcgPowerToolsResponse,
    type BulkOperationExportResponse as BulkOperationExportResponse,
    type BulkOperationUpdateResponse as BulkOperationUpdateResponse,
    type BulkOperationRetrieveJobResponse as BulkOperationRetrieveJobResponse,
    type BulkOperationImportParams as BulkOperationImportParams,
    type BulkOperationImportCardmarketParams as BulkOperationImportCardmarketParams,
    type BulkOperationImportTcgplayerParams as BulkOperationImportTcgplayerParams,
    type BulkOperationImportTcgPowerToolsParams as BulkOperationImportTcgPowerToolsParams,
    type BulkOperationExportParams as BulkOperationExportParams,
    type BulkOperationUpdateParams as BulkOperationUpdateParams,
  };
}
