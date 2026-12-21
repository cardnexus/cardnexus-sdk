// File generated from our OpenAPI spec by Scalar. See README.md for details.

import { APIPromise, type APIResponseProps } from './api-promise';
import * as Errors from './error';
import { uuid4 } from './internal/utils/uuid';
import { validatePositiveInteger, isAbsoluteURL, safeJSON, isEmptyObj } from './internal/utils/values';
import { sleep } from './internal/utils/sleep';
import { castToError, isAbortError } from './internal/errors';
import { MAX_ERROR_BODY_BYTES, holdDeadline, readBodyText } from './internal/utils/body';
import { getPlatformHeaders, isRunningInBrowser } from './internal/detect-platform';
import * as Shims from './internal/shims';
import * as Opts from './internal/request-options';
import { readEnv } from './internal/utils/env';
import {
  formatRequestDetails,
  loggerFor,
  parseLogLevel,
  redactErrorBody,
  redactHeaders,
  redactQuery,
  redactUrl,
  type LogLevel,
  type Logger,
} from './internal/utils/log';
export type { Logger, LogLevel } from './internal/utils/log';
import type { RequestInit, RequestInfo, BodyInit, Fetch } from './internal/builtin-types';
import { buildHeaders, type HeadersLike, type NullableHeaders } from './internal/headers';
import type { FinalRequestOptions, RequestOptions } from './internal/request-options';
import type { HTTPMethod, FinalizedRequestInit, MergedRequestInit, PromiseOrValue } from './internal/types';
import { stringifyQuery } from './internal/utils/query';
import { toFile } from './core/uploads';
import { VERSION } from './version';
import {
  Offers,
  type DateString,
  type CatalogID,
  type OfferListResponse,
  type OfferCreateResponse,
  type OfferRetrieveResponse,
  type OfferCounterResponse,
  type OfferAcceptResponse,
  type OfferDeclineResponse,
  type OfferCancelResponse,
  type OfferCreateToCartResponse,
  type OfferListParams,
  type OfferCreateParams,
  type OfferCounterParams,
  type OfferAcceptParams,
  type OfferDeclineParams,
  type OfferCancelParams,
  type OfferCreateToCartParams,
} from './resources/offers';
import {
  Account,
  type Money,
  type AccountMeResponse,
  type AccountBalanceResponse,
} from './resources/account/account';
import {
  Products,
  type GameSummary,
  type ExpansionSummary,
  type CardProduct,
  type SealedProduct,
  type CardProductDetail,
  type SealedProductDetail,
  type ProductListing,
  type EmbeddedGame,
  type EmbeddedExpansion,
  type ExternalIDs,
  type ListingSeller,
  type ProductListGamesResponse,
  type ProductListGameExpansionsResponse,
  type ProductSearchResponse,
  type ProductRetrieveResponse,
  type ProductListListingsResponse,
  type ProductResolveResponse,
  type ProductListGameExpansionsParams,
  type ProductSearchParams,
  type ProductListListingsParams,
  type ProductResolveParams,
} from './resources/products';
import {
  Feeds,
  type FeedRetrieveResponse,
  type FeedListCatalogResponse,
  type FeedListExpansionsResponse,
  type FeedListPricesResponse,
  type FeedListChangelogResponse,
  type FeedListChangelogParams,
} from './resources/feeds';
import {
  Pricing,
  type FinishPriceBlocks,
  type CardCondition,
  type PricingListProductPricesResponse,
  type PricingListHistoryResponse,
  type PricingListSalesResponse,
  type PricingListHistoryParams,
  type PricingListSalesParams,
} from './resources/pricing';
import { Optimizer } from './resources/optimizer/optimizer';
import { Cart, type CartClearParams } from './resources/cart/cart';
import {
  Lines,
  type CustomID,
  type Graded,
  type LineListResponse,
  type LineCreateResponse,
  type LineSearchResponse,
  type LineRetrieveResponse,
  type LineUpdateResponse,
  type LineDeleteResponse,
  type LineSetMediaResponse,
  type LineListParams,
  type LineCreateParams,
  type LineSearchParams,
  type LineUpdateParams,
  type LineDeleteParams,
  type LineSetMediaParams,
} from './resources/lines';
import {
  BulkOperations,
  type InventoryLabelFilter,
  type InventoryComment,
  type BulkOperationImportResponse,
  type BulkOperationImportCardmarketResponse,
  type BulkOperationImportTcgplayerResponse,
  type BulkOperationImportTcgPowerToolsResponse,
  type BulkOperationExportResponse,
  type BulkOperationUpdateResponse,
  type BulkOperationRetrieveJobResponse,
  type BulkOperationImportParams,
  type BulkOperationImportCardmarketParams,
  type BulkOperationImportTcgplayerParams,
  type BulkOperationImportTcgPowerToolsParams,
  type BulkOperationExportParams,
  type BulkOperationUpdateParams,
} from './resources/bulk-operations';
import {
  Tags,
  type TagListResponse,
  type TagCreateResponse,
  type TagUpdateResponse,
  type TagCreateParams,
  type TagUpdateParams,
  type TagDeleteParams,
} from './resources/tags';
import {
  Locations,
  type LocationListResponse,
  type LocationCreateResponse,
  type LocationUpdateResponse,
  type LocationCreateParams,
  type LocationUpdateParams,
  type LocationDeleteParams,
} from './resources/locations';
import {
  Listings,
  type ListingListResponse,
  type ListingCreateResponse,
  type ListingUpdateResponse,
  type ListingDeleteResponse,
  type ListingListParams,
  type ListingCreateParams,
  type ListingUpdateParams,
  type ListingDeleteParams,
} from './resources/listings';
import {
  Lists,
  type ListListResponse,
  type ListCreateResponse,
  type ListRetrieveResponse,
  type ListUpdateResponse,
  type ListDeleteResponse,
  type ListListParams,
  type ListCreateParams,
  type ListRetrieveParams,
  type ListUpdateParams,
  type ListDeleteParams,
} from './resources/lists';
import {
  ListItems,
  type ListItemCreateResponse,
  type ListItemDeleteResponse,
  type ListItemCreateParams,
  type ListItemDeleteParams,
} from './resources/list-items';
import {
  Sales,
  type Sale,
  type SaleDetail,
  type OrderStatus,
  type SellerFee,
  type SalePayout,
  type OrderParty,
  type OrderShippingAddress,
  type OrderMetadata,
  type OrderShipping,
  type OrderCancellation,
  type OrderPartyReliability,
  type OrderTrackingEvent,
  type SaleListResponse,
  type SaleListParams,
  type SaleMarkShippedParams,
  type SaleCancelParams,
  type SaleRefundParams,
  type SaleSetMetadataParams,
} from './resources/sales';
import {
  Purchases,
  type Purchase,
  type PurchaseDetail,
  type OrderLineItem,
  type PurchaseRefund,
  type PurchaseListResponse,
  type PurchaseListParams,
} from './resources/purchases';
import {
  Tracking,
  type TrackingPushEventsResponse,
  type TrackingPushEventsParams,
} from './resources/tracking';
import { Connect, type ConnectExchangeResponse, type ConnectExchangeParams } from './resources/connect';
import {
  Accounts,
  type AccountCreateResponse,
  type AccountCreateOnboardingLinkResponse,
  type AccountCreateParams,
  type AccountCreateOnboardingLinkParams,
} from './resources/accounts';
import {
  Webhooks,
  type OfferCreatedWebhookEvent,
  type OfferUpdatedWebhookEvent,
  type OrderCreatedWebhookEvent,
  type OrderStatusChangedWebhookEvent,
  type MessageReceivedWebhookEvent,
  type BalanceUpdatedWebhookEvent,
  type InventoryQuantityChangedWebhookEvent,
  type InventoryImportCompletedWebhookEvent,
  type InventoryExportCompletedWebhookEvent,
  type OptimizerRunCompletedWebhookEvent,
  type OptimizerRunFailedWebhookEvent,
  type ParsedWebhookEvent,
} from './resources/webhooks';

export type AuthTokenProvider = () => string | Promise<string>;

export interface ClientOptions {
  /**
   * CardNexus API key. Mint one from cardnexus.com → Settings → API Keys. Format: `cnk_live_` followed by a random string.
   */
  bearerAuth?: string | AuthTokenProvider | undefined;

  /**
   * Secret used to verify incoming webhook signatures.
   */
  webhookSecret?: string | null | undefined;

  /**
   * Override the default base URL for the API, e.g., "https://api.example.com/v2/"
   *
   * Defaults to process.env["CARDNEXUS_BASE_URL"].
   */
  baseURL?: string | null | undefined;

  /**
   * The maximum amount of time (in milliseconds) that the client should wait for a response
   * from the server before timing out a single request.
   *
   * Note that request timeouts are retried by default, so in a worst-case scenario you may wait
   * much longer than this timeout before the promise succeeds or fails.
   *
   * @unit milliseconds
   */
  timeout?: number | undefined;

  /**
   * Additional `RequestInit` options to be passed to `fetch` calls.
   * Properties will be overridden by per-request `fetchOptions`.
   */
  fetchOptions?: MergedRequestInit | undefined;

  /**
   * Specify a custom `fetch` function implementation.
   *
   * If not provided, we expect that `fetch` is defined globally.
   *
   * The client passes `redirect: 'manual'` and follows redirects itself, dropping credentials when
   * a redirect leaves the API's origin. A custom `fetch` must honor that option: one that follows
   * redirects on its own would re-send API keys and cookies to whatever host a redirect names, and
   * a response it reports as `redirected` is refused for that reason. Every hop of a redirect goes
   * through this function, so a wrapper that adds a credential itself must add it only for the
   * API's own origin. A request whose `fetchOptions` set `redirect: 'manual'` gets its 3xx answer
   * back unfollowed, so a caller can read a signed URL from `Location`; `'error'` is kept too.
   *
   * In a browser or a browser worker, which hide a manual redirect's target, a request whose only
   * credentials are ones the browser itself keeps on the origin (`Authorization`, cookies) is sent
   * with `redirect: 'follow'`. A request carrying an API key header is not, so a redirect it meets
   * fails with an `APIConnectionError` rather than handing that key to another host.
   */
  fetch?: Fetch | undefined;

  /**
   * The maximum number of times that the client will retry a request in case of a
   * temporary failure, like a network error or a 5XX error from the server.
   *
   * @default 2
   */
  maxRetries?: number | undefined;

  /**
   * Default headers to include with every request to the API.
   *
   * These can be removed in individual requests by explicitly setting the
   * header to `null` in request options.
   */
  defaultHeaders?: HeadersLike | undefined;

  /**
   * Default query parameters to include with every request to the API.
   *
   * These can be removed in individual requests by explicitly setting the
   * param to `undefined` in request options.
   */
  defaultQuery?: Record<string, string | undefined> | undefined;

  /**
   * Set the log level.
   *
   * Defaults to process.env["CARDNEXUS_LOG"] or 'warn' if it isn't set.
   */
  logLevel?: LogLevel | undefined;

  /**
   * Set the logger.
   *
   * Defaults to globalThis.console.
   */
  logger?: Logger | undefined;
}

export type CardNexusPublicAPIOptions = ClientOptions;

/**
 * API Client for interfacing with the CardNexusPublicApi API.
 */
export class CardNexusPublicAPI {
  bearerAuth: string | AuthTokenProvider;
  webhookSecret: string | null;

  baseURL: string;
  maxRetries: number;
  timeout: number;
  logger: Logger;
  logLevel: LogLevel | undefined;
  fetchOptions: MergedRequestInit | undefined;
  /**
   * The `fetch` implementation every request is sent through: the `fetch` client option, or the
   * platform default. A replacement must honor the same contract as that option.
   */
  fetch: Fetch;
  #encoder: Opts.RequestEncoder;
  protected idempotencyHeader?: string;
  private _baseURLOverridden: boolean;
  private _defaultBaseURL: string;
  private _options: ClientOptions;

  /**
   * API Client for interfacing with the CardNexusPublicApi API.
   *
   * @param {string | AuthTokenProvider | undefined} [opts.bearerAuth=process.env["BEARER_AUTH"] ?? undefined]
   * @param {string | null | undefined} [opts.webhookSecret=process.env["CARDNEXUS_WEBHOOK_SECRET"] ?? null]
   * @param {string} [opts.baseURL=process.env["CARDNEXUS_BASE_URL"] ?? https://public-api.cardnexus.com/v1] - Override the default base URL for the API.
   * @param {number} [opts.timeout=1 minute] - The maximum amount of time (in milliseconds) the client will wait for a response before timing out.
   * @param {MergedRequestInit} [opts.fetchOptions] - Additional `RequestInit` options to be passed to `fetch` calls.
   * @param {Fetch} [opts.fetch] - Specify a custom `fetch` function implementation.
   * @param {number} [opts.maxRetries=2] - The maximum number of times the client will retry a request.
   * @param {HeadersLike} opts.defaultHeaders - Default headers to include with every request to the API.
   * @param {Record<string, string | undefined>} opts.defaultQuery - Default query parameters to include with every request to the API.
   */
  constructor({
    baseURL = readEnv('CARDNEXUS_BASE_URL'),
    bearerAuth = readEnv('BEARER_AUTH'),
    webhookSecret = readEnv('CARDNEXUS_WEBHOOK_SECRET') ?? null,
    ...opts
  }: ClientOptions = {}) {
    if (bearerAuth === undefined) {
      throw new Errors.CardNexusPublicAPIError(
        "The BEARER_AUTH environment variable is missing or empty; either provide it, or instantiate the CardNexusPublicAPI client with an bearerAuth option, like new CardNexusPublicAPI({ bearerAuth: 'My Bearer Auth' }).",
      );
    }

    const options: ClientOptions = {
      bearerAuth,
      webhookSecret,
      ...opts,
      baseURL: baseURL || 'https://public-api.cardnexus.com/v1',
    };
    const baseURLOverridden = baseURL !== null && baseURL !== undefined && baseURL !== '';
    const defaultBaseURL = 'https://public-api.cardnexus.com/v1';
    this.baseURL = options.baseURL || defaultBaseURL;
    this.timeout = options.timeout ?? CardNexusPublicAPI.DEFAULT_TIMEOUT /* 1 minute */;
    this.logger = options.logger ?? console;
    const defaultLogLevel = 'warn';
    // Set default logLevel early so that we can log a warning in parseLogLevel.
    this.logLevel = defaultLogLevel;
    this.logLevel =
      parseLogLevel(options.logLevel, 'ClientOptions.logLevel', this) ??
      parseLogLevel(readEnv('CARDNEXUS_LOG'), 'process.env["CARDNEXUS_LOG"]', this) ??
      defaultLogLevel;
    this.fetchOptions = options.fetchOptions;
    this.maxRetries = options.maxRetries ?? 2;
    this.fetch = options.fetch ?? Shims.getDefaultFetch();
    this.#encoder = Opts.FallbackEncoder;

    const customHeadersEnv = readEnv('CARDNEXUS_CUSTOM_HEADERS');
    if (customHeadersEnv) {
      const parsed: Record<string, string> = {};
      for (const line of customHeadersEnv.split('\n')) {
        const colon = line.indexOf(':');
        if (colon >= 0) {
          parsed[line.substring(0, colon).trim()] = line.substring(colon + 1).trim();
        }
      }
      options.defaultHeaders = { ...parsed, ...options.defaultHeaders };
    }

    this._options = { ...options, baseURL: baseURLOverridden ? this.baseURL : undefined };
    this._baseURLOverridden = baseURLOverridden;
    this._defaultBaseURL = defaultBaseURL;

    this.bearerAuth = bearerAuth;
    this.webhookSecret = webhookSecret;
  }

  withOptions(options: Partial<ClientOptions>): this {
    const client = new (this.constructor as new (props: ClientOptions) => this)({
      ...this._options,
      ...(this.#baseURLOverridden() ? { baseURL: this.baseURL } : {}),
      maxRetries: this.maxRetries,
      timeout: this.timeout,
      logger: this.logger,
      logLevel: this.logLevel,
      fetch: this.fetch,
      fetchOptions: this.fetchOptions,
      bearerAuth: this.bearerAuth,
      webhookSecret: this.webhookSecret,
      ...options,
    });
    return client;
  }

  #baseURLOverridden(): boolean {
    // A named environment selects a default URL; only explicit overrides should bypass per-request defaults.
    return this._baseURLOverridden || this.baseURL !== this._defaultBaseURL;
  }

  /**
   * The client as `JSON.stringify` sees it: every credential masked, and the resource accessors,
   * which point back at the client, left out.
   */
  toJSON(): Record<string, unknown> {
    const view: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(this)) {
      if (typeof value === 'object' && value !== null && (value as { _client?: unknown })._client === this)
        continue;
      view[key] = redactClientField(key, value);
    }
    return view;
  }

  /** What `console.log` and `util.inspect` print for the client: the masked view `toJSON` builds. */
  [Symbol.for('nodejs.util.inspect.custom')](): Record<string, unknown> {
    return this.toJSON();
  }

  protected defaultQuery(): Record<string, string | undefined> | undefined {
    return this._options.defaultQuery;
  }

  protected stringifyQuery(query: object | Record<string, unknown>): string {
    return stringifyQuery(query);
  }

  private getUserAgent(): string {
    return `CardNexusPublicAPI/JS ${VERSION}`;
  }

  protected defaultIdempotencyKey(): string {
    return `scalar-node-retry-${uuid4()}`;
  }

  protected makeStatusError(
    status: number,
    error: object | undefined,
    message: string | undefined,
    headers: Headers,
  ): Errors.APIError {
    return Errors.APIError.generate(status, error, message, headers);
  }

  buildURL(
    path: string,
    query: Record<string, unknown> | null | undefined,
    defaultBaseURL?: string | undefined,
  ): string {
    const baseURL = (!this.#baseURLOverridden() && defaultBaseURL) || this.baseURL;
    // Guarantee exactly one "/" between baseURL and path so that bases without a trailing slash
    // and paths without a leading slash do not fuse into a malformed URL (e.g. ".../v1" + "widgets").
    const url = isAbsoluteURL(path)
      ? new URL(path)
      : new URL(
          (baseURL.endsWith('/') ? baseURL : baseURL + '/') + (path.startsWith('/') ? path.slice(1) : path),
        );

    const defaultQuery = this.defaultQuery();
    const pathQuery = Object.fromEntries(url.searchParams);
    if (!isEmptyObj(defaultQuery) || !isEmptyObj(pathQuery)) {
      query = { ...pathQuery, ...defaultQuery, ...query };
    }

    if (typeof query === 'object' && query && !Array.isArray(query)) {
      url.search = this.stringifyQuery(query);
    }

    return url.toString();
  }

  /**
   * Used as a callback for mutating the given `FinalRequestOptions` object.
   */
  protected async prepareOptions(options: FinalRequestOptions): Promise<void> {}

  /**
   * Used as a callback for mutating the given `RequestInit` object.
   *
   * This is useful for cases where you want to add certain headers based off of
   * the request properties, e.g. `method` or `url`.
   */
  protected async prepareRequest(
    request: RequestInit,
    { url, options }: { url: string; options: FinalRequestOptions },
  ): Promise<void> {}

  get<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('get', path, opts);
  }

  post<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('post', path, opts);
  }

  patch<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('patch', path, opts);
  }

  put<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('put', path, opts);
  }

  delete<Rsp>(path: string, opts?: PromiseOrValue<RequestOptions>): APIPromise<Rsp> {
    return this.methodRequest('delete', path, opts);
  }

  private methodRequest<Rsp>(
    method: HTTPMethod,
    path: string,
    opts?: PromiseOrValue<RequestOptions>,
  ): APIPromise<Rsp> {
    return this.request(
      Promise.resolve(opts).then((opts) => {
        return { method, path, ...opts } as FinalRequestOptions;
      }),
    );
  }

  request<Rsp>(
    options: PromiseOrValue<FinalRequestOptions>,
    remainingRetries: number | null = null,
  ): APIPromise<Rsp> {
    return new APIPromise(this, this.makeRequest(options, remainingRetries, undefined));
  }

  private async makeRequest(
    optionsInput: PromiseOrValue<FinalRequestOptions>,
    retriesRemaining: number | null,
    retryOfRequestLogID: string | undefined,
  ): Promise<APIResponseProps> {
    const options = await optionsInput;
    const maxRetries = options.maxRetries ?? this.maxRetries;
    if (retriesRemaining == null) {
      retriesRemaining = maxRetries;
    }

    await this.prepareOptions(options);

    const { req, url, timeout, omittedHeaders } = await this.buildRequest(options, {
      retryCount: maxRetries - retriesRemaining,
    });
    // A streamed body (a file stream) is drained by this attempt, so it is not retried.
    if (isOneShotBody(req.body)) retriesRemaining = 0;

    await this.prepareRequest(req, { url, options });
    // Checked on the headers as they will be sent, so a credential `prepareRequest` added counts;
    // `omittedHeaders` are the names a header source set to `null` that no later source set again.
    this.validateAuth(
      url,
      req.headers instanceof Headers ? req.headers : new Headers(req.headers),
      options,
      omittedHeaders,
    );

    /** Not an API request ID, just for correlating local log entries. */
    const requestLogID = 'log_' + ((Math.random() * (1 << 24)) | 0).toString(16).padStart(6, '0');
    const retryLogStr = retryOfRequestLogID === undefined ? '' : `, retryOf: ${retryOfRequestLogID}`;
    const startTime = Date.now();

    loggerFor(this).debug(
      `[${requestLogID}] sending request`,
      formatRequestDetails({
        retryOfRequestLogID,
        method: options.method,
        url,
        options,
        headers: req.headers,
      }),
    );

    if (options.signal?.aborted) {
      throw new Errors.APIUserAbortError();
    }

    const controller = new AbortController();
    // The deadline stays armed until the body is read, not just until headers arrive, so a server
    // that answers quickly and then trickles its body is still cut off at `timeout`.
    const { release: releaseDeadline, unref: unrefDeadline } = this.#armDeadline(
      req.signal,
      timeout,
      controller,
    );
    // A subclass's own `fetchWithTimeout` sends the request; the deadline above still covers the body.
    const viaOverride = this.fetchWithTimeout !== CardNexusPublicAPI.prototype.fetchWithTimeout;
    const response = await (viaOverride
      ? Promise.resolve().then(() => this.fetchWithTimeout(url, req, timeout, controller))
      : this.#fetchFollowingRedirects(url, req, controller)
    ).catch(castToError);
    const headersTime = Date.now();

    if (response instanceof globalThis.Error) {
      releaseDeadline();
      // A redirect the SDK refused to follow fails the same way on every attempt, so it is not retried.
      if (isRefusedRedirect(response)) throw response;
      const retryMessage = `retrying, ${retriesRemaining} attempts remaining`;
      // The signal the request was sent with, so an aborted `fetchOptions.signal` reads as a cancel too.
      if (req.signal?.aborted) {
        throw new Errors.APIUserAbortError();
      }
      // detect native connection timeout errors
      // deno throws "TypeError: error sending request for url (https://example/): client error (Connect): tcp connect error: Operation timed out (os error 60): Operation timed out (os error 60)"
      // undici throws "TypeError: fetch failed" with cause "ConnectTimeoutError: Connect Timeout Error (attempted address: example:443, timeout: 1ms)"
      // others do not provide enough information to distinguish timeouts from other connection errors
      const isTimeout =
        isAbortError(response) ||
        /timed? ?out/i.test(String(response) + ('cause' in response ? String(response.cause) : ''));
      if (retriesRemaining) {
        loggerFor(this).info(
          `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} - ${retryMessage}`,
        );
        loggerFor(this).debug(
          `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} (${retryMessage})`,
          formatRequestDetails({
            retryOfRequestLogID,
            url,
            durationMs: headersTime - startTime,
            message: response.message,
          }),
        );
        return this.retryRequest(options, retriesRemaining, retryOfRequestLogID ?? requestLogID, req.signal);
      }
      loggerFor(this).info(
        `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} - error; no more retries left`,
      );
      loggerFor(this).debug(
        `[${requestLogID}] connection ${isTimeout ? 'timed out' : 'failed'} (error; no more retries left)`,
        formatRequestDetails({
          retryOfRequestLogID,
          url,
          durationMs: headersTime - startTime,
          message: response.message,
        }),
      );
      if (isTimeout) {
        throw new Errors.APIConnectionTimeoutError();
      }
      throw new Errors.APIConnectionError({ cause: response });
    }

    const responseInfo = `[${requestLogID}${retryLogStr}] ${req.method} ${redactUrl(url)} ${
      response.ok ? 'succeeded' : 'failed'
    } with status ${response.status} in ${headersTime - startTime}ms`;

    if (!response.ok) {
      const shouldRetry = await this.shouldRetry(response);
      if (retriesRemaining && shouldRetry) {
        const retryMessage = `retrying, ${retriesRemaining} attempts remaining`;

        // We don't need the body of this response.
        releaseDeadline();
        await Shims.CancelReadableStream(response.body);
        loggerFor(this).info(`${responseInfo} - ${retryMessage}`);
        loggerFor(this).debug(
          `[${requestLogID}] response error (${retryMessage})`,
          formatRequestDetails({
            retryOfRequestLogID,
            url: response.url,
            status: response.status,
            headers: response.headers,
            durationMs: headersTime - startTime,
          }),
        );
        return this.retryRequest(
          options,
          retriesRemaining,
          retryOfRequestLogID ?? requestLogID,
          req.signal,
          response.headers,
        );
      }

      const retryMessage = shouldRetry ? `error; no more retries left` : `error; not retryable`;

      loggerFor(this).info(`${responseInfo} - ${retryMessage}`);

      // Only the first 64 KiB of an error body is read: enough for any message, and a hostile or
      // broken server cannot make the client buffer more. The read still runs under the deadline.
      const errText = await readBodyText(response, MAX_ERROR_BODY_BYTES, 'truncate').catch(
        (err: any) => castToError(err).message,
      );
      releaseDeadline();
      const errJSON = safeJSON(errText) as any;
      const errMessage = errJSON ? undefined : redactErrorBody(errText, MAX_ERROR_BODY_BYTES);

      loggerFor(this).debug(
        `[${requestLogID}] response error (${retryMessage})`,
        formatRequestDetails({
          retryOfRequestLogID,
          url: response.url,
          status: response.status,
          headers: response.headers,
          message: errMessage,
          durationMs: Date.now() - startTime,
        }),
      );

      const err = this.makeStatusError(response.status, errJSON, errMessage, response.headers);
      throw err;
    }

    loggerFor(this).info(responseInfo);
    loggerFor(this).debug(
      `[${requestLogID}] response start`,
      formatRequestDetails({
        retryOfRequestLogID,
        url: response.url,
        status: response.status,
        headers: response.headers,
        durationMs: headersTime - startTime,
      }),
    );

    // A streamed or binary body is the caller's to read at its own pace, so the deadline ends with
    // the headers there; a buffered body keeps it until `defaultParseResponse` has read it.
    if (options.stream || options.__binaryResponse) releaseDeadline();
    else {
      // Unreferenced so a response nobody parses (a call never awaited) cannot hold the process
      // open until the deadline; a body being read keeps it alive through its own socket.
      unrefDeadline();
      holdDeadline(controller, releaseDeadline);
    }

    return { response, options, controller, requestLogID, retryOfRequestLogID, startTime };
  }

  /**
   * Sends one request with a deadline on its response headers, following redirects as the client
   * does.
   *
   * Override it in a subclass to wrap every HTTP request this client sends to its API, retries included;
   * call `super.fetchWithTimeout` to send, which keeps the client's redirect handling. When a redirect
   * leaves the origin that drops the client's own credential headers, but a header an override adds
   * goes on to the redirect target, so a secret belongs in a client option rather than added here.
   * A client that does not override it skips this method and sends directly.
   *
   * The SDK's own deadline aborts `controller` and stays armed until a buffered body is read, so it
   * cuts off an override that sends through `super` or passes `controller.signal` on; a larger `ms`
   * passed to `super` cannot extend it, so set the `timeout` option instead.
   */
  async fetchWithTimeout(
    url: RequestInfo,
    init: RequestInit | undefined,
    ms: number,
    controller: AbortController,
  ): Promise<Response> {
    const deadline = this.#armDeadline(init?.signal, ms, controller);
    try {
      return await this.#fetchFollowingRedirects(url, init, controller);
    } finally {
      deadline.release();
    }
  }

  /**
   * Starts the request deadline on `controller` and forwards the caller's abort signal to it.
   *
   * `release` disarms the deadline. `unref` stops it alone from keeping a Node process alive, for
   * the stretch where it waits on a body nobody may ever read.
   */
  #armDeadline(
    signal: RequestInit['signal'],
    ms: number,
    controller: AbortController,
  ): { release: () => void; unref: () => void } {
    const abort = this._makeAbort(controller);
    if (signal?.aborted) abort();
    else if (signal) signal.addEventListener('abort', abort, { once: true });

    const timeout = setTimeout(abort, ms);
    return {
      release: () => clearTimeout(timeout),
      unref: () => (timeout as { unref?: () => void } | undefined)?.unref?.(),
    };
  }

  /**
   * Sends one request, following its redirects here rather than in `fetch`.
   *
   * Platform `fetch` strips only `Authorization` when a redirect leaves the origin, so it would hand
   * a header API key, cookies and a 307 body to whatever host the API names. Following here, where
   * the client knows which headers carry credentials, keeps them on the API's own origin.
   */
  async #fetchFollowingRedirects(
    url: RequestInfo,
    init: RequestInit | undefined,
    controller: AbortController,
  ): Promise<Response> {
    const { signal, method, ...options } = init || {};
    const isReadableBody = isOneShotBody(options.body);
    const request = typeof url === 'string' || url instanceof URL ? undefined : url;
    const carriesUnguardedCredential = [...new Headers(options.headers ?? request?.headers).keys()].some(
      (name) => CREDENTIAL_HEADERS.includes(name) && !BROWSER_GUARDED_HEADERS.includes(name),
    );
    const browserFollows = hidesRedirectTargets() && !carriesUnguardedCredential;
    const callerRedirect =
      options.redirect === 'error' || options.redirect === 'manual' ? options.redirect : undefined;

    const fetchOptions: RequestInit = {
      signal: controller.signal as any,
      ...(isReadableBody ? { duplex: 'half' } : {}),
      method: 'GET',
      ...options,
      redirect: callerRedirect ?? (browserFollows ? 'follow' : 'manual'),
    };
    if (method) {
      // Custom methods like 'patch' need to be uppercased
      // See https://github.com/nodejs/undici/issues/2294
      fetchOptions.method = method.toUpperCase();
    }

    // use undefined this binding; fetch errors if bound to something else in browsers and edge runtimes / workers
    let response = await this.fetch.call(undefined, url, fetchOptions);
    let current = request ? request.url : String(url);
    let hop: RequestInit = {
      ...fetchOptions,
      headers: new Headers(fetchOptions.headers ?? request?.headers),
    };
    // Once a hop leaves the origin, credentials stay dropped for the rest of the chain, even if a
    // later hop comes back: the foreign host chose where that hop goes.
    let leftOrigin = false;
    for (let redirects = 0; ; redirects++) {
      if (callerRedirect) return response;
      if (hop.redirect === 'manual' && response.redirected) {
        throw refuseRedirect(
          "The fetch implementation followed a redirect itself although the client asked it not to, so its response was not used. A custom fetch must honor redirect: 'manual'.",
        );
      }
      if (response.type === 'opaqueredirect') {
        // Browsers answer a manual redirect with an opaque response that hides its target, so there
        // is nothing safe to follow; it is refused rather than mistaken for the API's answer.
        throw refuseRedirect(
          carriesUnguardedCredential
            ? 'The server answered with a redirect, which this request does not follow: the platform hides the target from the SDK, and the request carries an API key header that could reach another host. Call the redirect target directly, or send the request from a server.'
            : 'The server answered with a redirect whose target this platform hides from the SDK, so it was not followed. Call the redirect target directly, or send the request from a server.',
        );
      }
      const location = REDIRECT_STATUSES.includes(response.status)
        ? response.headers.get('location')?.trim()
        : undefined;
      if (!location) return response;
      await Shims.CancelReadableStream(response.body);
      if (redirects >= MAX_REDIRECTS) throw refuseRedirect(`Maximum redirects exceeded (${MAX_REDIRECTS}).`);

      const from = new URL(current);
      let target: URL;
      try {
        target = new URL(location, from);
      } catch {
        throw refuseRedirect('The server redirected to a URL that cannot be parsed.');
      }
      if (target.protocol !== 'https:' && target.protocol !== 'http:') {
        throw refuseRedirect(`Refusing to follow a redirect to a ${target.protocol} URL.`);
      }
      if (from.protocol === 'https:' && target.protocol === 'http:') {
        throw refuseRedirect('Refusing to follow a redirect from https to http.');
      }

      const headers = new Headers(hop.headers);
      let nextMethod = hop.method ?? 'GET';
      let body = hop.body ?? request?.body ?? undefined;
      // A 303 (but for HEAD), and a 301 or 302 answering a POST, re-ask with a bodiless GET, as
      // browsers do. Every other redirect repeats the request, so its body has to be sent again.
      if (
        (response.status === 303 && nextMethod !== 'HEAD') ||
        ((response.status === 301 || response.status === 302) && nextMethod === 'POST')
      ) {
        nextMethod = 'GET';
        body = undefined;
        for (const name of [...headers.keys()]) if (name.startsWith('content-')) headers.delete(name);
      } else if (body != null && isOneShotBody(body)) {
        throw refuseRedirect(
          `Refusing to follow a ${response.status} redirect: the request body was a stream, which cannot be sent again.`,
        );
      }

      if (target.origin !== from.origin) leftOrigin = true;
      if (leftOrigin) {
        for (const name of CREDENTIAL_HEADERS) headers.delete(name);
      } else {
        // A `Location` the server spelled does not repeat our query credentials, so a same-origin
        // hop carries them over; appended rather than set so the target's own query keeps its bytes.
        for (const name of CREDENTIAL_QUERY) {
          const value = from.searchParams.get(name);
          if (value === null || target.searchParams.has(name)) continue;
          target.search =
            (target.search ? target.search + '&' : '?') +
            encodeURIComponent(name) +
            '=' +
            encodeURIComponent(value);
        }
      }

      hop = { ...hop, method: nextMethod, headers };
      if (body == null) {
        delete hop.body;
        delete (hop as { duplex?: unknown }).duplex;
      } else {
        hop.body = body;
      }
      current = target.href;
      response = await this.fetch.call(undefined, current, hop);
    }
  }

  private async shouldRetry(response: Response): Promise<boolean> {
    // Note this is not a standard header.
    const shouldRetryHeader = response.headers.get('x-should-retry');

    // If the server explicitly says whether or not to retry, obey.
    if (shouldRetryHeader === 'true') return true;
    if (shouldRetryHeader === 'false') return false;

    // Retry on request timeouts.
    if (response.status === 408) return true;

    // Retry on lock timeouts.
    if (response.status === 409) return true;

    // Retry on rate limits.
    if (response.status === 429) return true;

    // Retry internal errors.
    if (response.status >= 500) return true;

    return false;
  }

  private async retryRequest(
    options: FinalRequestOptions,
    retriesRemaining: number,
    requestLogID: string,
    signal: RequestInit['signal'],
    responseHeaders?: Headers | undefined,
  ): Promise<APIResponseProps> {
    let timeoutMillis: number | undefined;

    // Note the `retry-after-ms` header may not be standard, but is a good idea and we'd like proactive support for it.
    const retryAfterMillisHeader = responseHeaders?.get('retry-after-ms');
    if (retryAfterMillisHeader) {
      const timeoutMs = parseFloat(retryAfterMillisHeader);
      if (!Number.isNaN(timeoutMs)) {
        timeoutMillis = timeoutMs;
      }
    }

    // About the Retry-After header: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Retry-After
    const retryAfterHeader = responseHeaders?.get('retry-after');
    if (retryAfterHeader && !timeoutMillis) {
      const timeoutSeconds = parseFloat(retryAfterHeader);
      if (!Number.isNaN(timeoutSeconds)) {
        timeoutMillis = timeoutSeconds * 1000;
      } else {
        timeoutMillis = Date.parse(retryAfterHeader) - Date.now();
      }
    }

    // If the API asks us to wait a certain amount of time, just do what it says,
    // but cap server-provided delays at 60s so an oversized or malformed Retry-After
    // (e.g. `retry-after-ms: 999999999`, a past HTTP-date, or a value that Date.parse
    // failed on) cannot block retries for an unbounded amount of time. Otherwise fall
    // back to the default exponential-backoff calculation.
    const maxRetryAfterMillis = 60 * 1000;
    if (
      timeoutMillis === undefined ||
      !Number.isFinite(timeoutMillis) ||
      timeoutMillis <= 0 ||
      timeoutMillis > maxRetryAfterMillis
    ) {
      const maxRetries = options.maxRetries ?? this.maxRetries;
      timeoutMillis = this.calculateDefaultRetryTimeoutMillis(retriesRemaining, maxRetries);
    }
    // Cancelling during the backoff ends the call now, rather than after the delay and one more request.
    await sleep(timeoutMillis, signal);
    if (signal?.aborted) {
      throw new Errors.APIUserAbortError();
    }

    return this.makeRequest(options, retriesRemaining - 1, requestLogID);
  }

  private calculateDefaultRetryTimeoutMillis(retriesRemaining: number, maxRetries: number): number {
    const initialRetryDelay = 0.5;
    const maxRetryDelay = 8.0;

    const numRetries = maxRetries - retriesRemaining;

    // Apply exponential backoff, but not more than the max.
    const sleepSeconds = Math.min(initialRetryDelay * Math.pow(2, numRetries), maxRetryDelay);

    // Apply some jitter, take up to at most 25 percent of the retry time.
    const jitter = 1 - Math.random() * 0.25;

    return sleepSeconds * jitter * 1000;
  }

  async buildRequest(
    inputOptions: FinalRequestOptions,
    { retryCount = 0 }: { retryCount?: number } = {},
  ): Promise<{
    req: FinalizedRequestInit;
    url: string;
    timeout: number;
    omittedHeaders?: ReadonlySet<string>;
  }> {
    const options = { ...inputOptions };
    const { method, path, query, defaultBaseURL } = options;

    const url = this.buildURL(path!, query as Record<string, unknown>, defaultBaseURL);
    if ('timeout' in options) validatePositiveInteger('timeout', options.timeout);
    options.timeout = options.timeout ?? this.timeout;
    // A `Response` body (an `Uploadable`) is read into a `Blob` once, so every platform can upload it
    // and a retry can send it again.
    if (Shims.isFetchResponse(options.body)) {
      const signal = requestCallSignal(this.fetchOptions, options);
      const deadline = options.timeout;
      inputOptions.body = options.body = await readResponseBody(options.body, deadline, signal);
    }
    const { bodyHeaders, body } = this.buildBody({ options });
    // Headers read the caller's own options, not the copy defaulted above: `X-Scalar-Timeout`
    // reports an explicit per-request timeout, and the idempotency key written back here has to
    // land where the retry can see it.
    const reqHeaders = await this.buildHeaders({ options: inputOptions, method, bodyHeaders, retryCount });

    const req: FinalizedRequestInit = {
      method,
      headers: reqHeaders.values,
      ...((globalThis as any).ReadableStream &&
        body instanceof (globalThis as any).ReadableStream && { duplex: 'half' }),
      // `buildBody` already collapses no-body into `undefined`; here we only need to drop that
      // sentinel. A truthiness spread would also strip an intentional empty-string body.
      ...(body !== undefined && { body }),
      ...((this.fetchOptions as any) ?? {}),
      // The call's own signal beats the client's `fetchOptions.signal`; the call's `fetchOptions` beats both.
      ...(options.signal && { signal: options.signal }),
      ...((options.fetchOptions as any) ?? {}),
    };
    return { req, url, timeout: options.timeout, omittedHeaders: reqHeaders.nulls };
  }

  private async buildHeaders({
    options,
    method,
    bodyHeaders,
    retryCount,
  }: {
    options: FinalRequestOptions;
    method: HTTPMethod;
    bodyHeaders: HeadersLike;
    retryCount: number;
  }): Promise<NullableHeaders> {
    let idempotencyHeaders: HeadersLike = {};
    if (this.idempotencyHeader) {
      if (!options.idempotencyKey && method !== 'get') options.idempotencyKey = this.defaultIdempotencyKey();
      if (options.idempotencyKey) idempotencyHeaders[this.idempotencyHeader] = options.idempotencyKey;
    }

    const headers = buildHeaders([
      idempotencyHeaders,
      {
        Accept: 'application/json',
        'User-Agent': this.getUserAgent(),
        'X-Scalar-Retry-Count': String(retryCount),
        ...(options.timeout ? { 'X-Scalar-Timeout': String(Math.trunc(options.timeout / 1000)) } : {}),
        ...getPlatformHeaders(),
      },
      await this.authHeaders(options),
      this._options.defaultHeaders,
      bodyHeaders,
      options.headers,
    ]);
    appendAuthCookies(headers.values, await this.authCookiesAsync());

    // Last, so a subclass sees the headers as they leave here.
    await this.validateHeaders(headers);

    return headers;
  }

  /**
   * Runs once for every HTTP request built from the client's headers, at the end of header building,
   * with the headers it will be sent with: `values` holds them and `nulls` the names the call removed
   * with a `null`. It runs before the SDK checks the credential, which waits for `prepareRequest`.
   * Throwing, or rejecting from an `async` override, which is awaited, rejects the request before it
   * is sent. Does nothing unless a subclass overrides it.
   * `fetchOptions.headers` and `prepareRequest` are applied afterwards, so the hook does not see them.
   */
  protected validateHeaders({ values, nulls }: NullableHeaders): void {}

  private _makeAbort(controller: AbortController) {
    // note: we can't just inline this method inside `#armDeadline()` because then the closure
    //       would capture all request options, and cause a memory leak.
    return () => controller.abort();
  }

  private buildBody({ options: { body, headers: rawHeaders } }: { options: FinalRequestOptions }): {
    bodyHeaders: HeadersLike;
    body: BodyInit | undefined;
  } {
    // Skip only `null`/`undefined` so an intentional empty-string (or 0/false) payload still
    // reaches the encoder. A plain `!body` check would silently drop those falsy-but-valid bodies,
    // and `null` must be excluded here too because the iterator check below uses `in`, which
    // throws on null.
    if (body == null) {
      return { bodyHeaders: undefined, body: undefined };
    }
    // A `content-type` from either header bag says how the body is already encoded; the request's
    // own wins over the client-wide default, as it does on the wire.
    const headers = buildHeaders([this._options.defaultHeaders, rawHeaders]);
    if (
      // Pass raw type verbatim
      ArrayBuffer.isView(body) ||
      body instanceof ArrayBuffer ||
      body instanceof DataView ||
      // A string is only already-encoded when something has said what it is encoded as.
      // Generated call sites state the declared request media type, so a `text/plain` or
      // ndjson payload reaches the wire byte-for-byte. A string with no `content-type` came
      // from a body the document declared as JSON — `{ "type": "string" }` — and encoding it
      // below is what puts the quotes the server parses for around it.
      (typeof body === 'string' && headers.values.has('content-type')) ||
      // `Blob` is superset of `File`
      ((globalThis as any).Blob && body instanceof (globalThis as any).Blob) ||
      // `FormData` -> `multipart/form-data`
      body instanceof FormData ||
      // `URLSearchParams` -> `application/x-www-form-urlencoded`
      body instanceof URLSearchParams ||
      // Send chunked stream (each chunk has own `length`)
      ((globalThis as any).ReadableStream && body instanceof (globalThis as any).ReadableStream)
    ) {
      return { bodyHeaders: undefined, body: body as BodyInit };
    } else if (
      typeof body === 'object' &&
      (Symbol.asyncIterator in body ||
        (Symbol.iterator in body && 'next' in body && typeof body.next === 'function'))
    ) {
      return { bodyHeaders: undefined, body: Shims.ReadableStreamFrom(body as AsyncIterable<Uint8Array>) };
    } else if (
      typeof body === 'object' &&
      headers.values.get('content-type') === 'application/x-www-form-urlencoded'
    ) {
      return {
        bodyHeaders: { 'content-type': 'application/x-www-form-urlencoded' },
        body: this.stringifyQuery(body),
      };
    } else {
      return this.#encoder({ body, headers });
    }
  }

  /**
   * Refuses a request that carries none of the credentials the API requires, before it is sent, with
   * an `AuthenticationError`. Runs after `prepareRequest`, on the headers the request is sent with, so
   * a credential a subclass adds there counts. A credential header set to `null` in the client's
   * `defaultHeaders`, the call's `headers` or by `prepareOptions` is explicitly omitted and not
   * refused either: `omitted` holds those names, lowercased, minus any a later source set again.
   * Called without `omitted`, as by an override passing three arguments to `super`, the call's own
   * `headers` decide which are omitted.
   */
  protected validateAuth(
    url: string,
    headers: Headers,
    options: FinalRequestOptions,
    omitted?: ReadonlySet<string>,
  ): void {
    if (headers.has('Authorization')) return;
    if ((omitted ?? buildHeaders([options.headers]).nulls).has('authorization')) return;
    throw new Errors.AuthenticationError(
      401,
      undefined,
      'Could not resolve authentication method. Expected the bearerAuth to be set. Or for the "Authorization" headers to be explicitly omitted',
      headers,
    );
  }

  authHeadersSync(): Record<string, string> {
    const headers: Record<string, string> = {};
    const bearerAuth = this.resolveAuthOptionSync('bearerAuth', this.bearerAuth);
    if (bearerAuth) headers['Authorization'] = `Bearer ${bearerAuth}`;
    return headers;
  }

  webSocketAuthHeaders(): Record<string, string> {
    const bearerAuth = this.resolveAuthOptionSync('bearerAuth', this.bearerAuth);
    if (bearerAuth) return { Authorization: `Bearer ${bearerAuth}` };
    return {};
  }

  protected async authHeaders(opts: FinalRequestOptions): Promise<NullableHeaders | undefined> {
    const bearerAuth = await this.resolveAuthOption('bearerAuth', this.bearerAuth);
    if (bearerAuth == null) {
      return undefined;
    }
    return buildHeaders([{ Authorization: `Bearer ${bearerAuth}` }]);
  }

  private async authQueryAsync(): Promise<Record<string, string>> {
    const query: Record<string, string> = {};
    return query;
  }

  private async authCookiesAsync(): Promise<Record<string, string>> {
    const cookies: Record<string, string> = {};
    return cookies;
  }

  private async resolveAuthOption(
    optionName: string,
    value: string | AuthTokenProvider | null | undefined,
  ): Promise<string | undefined> {
    if (value == null || value === '') return undefined;
    const token = typeof value === 'function' ? await value() : value;
    if (!token)
      throw new Errors.CardNexusPublicAPIError(`Expected '${optionName}' to resolve to a non-empty string.`);
    return token;
  }

  private resolveAuthOptionSync(
    optionName: string,
    value: string | AuthTokenProvider | null | undefined,
  ): string | undefined {
    if (value == null || value === '') return undefined;
    const token = typeof value === 'function' ? value() : value;
    if (typeof token !== 'string' || !token)
      throw new Errors.CardNexusPublicAPIError(`Expected '${optionName}' to resolve to a non-empty string.`);
    return token;
  }

  static CardNexusPublicAPI = this;
  static DEFAULT_TIMEOUT = 60000; // 1 minute

  static CardNexusPublicAPIError = Errors.CardNexusPublicAPIError;
  static APIError = Errors.APIError;
  static APIConnectionError = Errors.APIConnectionError;
  static APIConnectionTimeoutError = Errors.APIConnectionTimeoutError;
  static APIUserAbortError = Errors.APIUserAbortError;
  static NotFoundError = Errors.NotFoundError;
  static ConflictError = Errors.ConflictError;
  static RateLimitError = Errors.RateLimitError;
  static BadRequestError = Errors.BadRequestError;
  static AuthenticationError = Errors.AuthenticationError;
  static InternalServerError = Errors.InternalServerError;
  static PermissionDeniedError = Errors.PermissionDeniedError;
  static UnprocessableEntityError = Errors.UnprocessableEntityError;

  static toFile = toFile;

  offers: Offers = new Offers(this);
  account: Account = new Account(this);
  products: Products = new Products(this);
  feeds: Feeds = new Feeds(this);
  pricing: Pricing = new Pricing(this);
  optimizer: Optimizer = new Optimizer(this);
  cart: Cart = new Cart(this);
  lines: Lines = new Lines(this);
  bulkOperations: BulkOperations = new BulkOperations(this);
  tags: Tags = new Tags(this);
  locations: Locations = new Locations(this);
  listings: Listings = new Listings(this);
  lists: Lists = new Lists(this);
  listItems: ListItems = new ListItems(this);
  sales: Sales = new Sales(this);
  purchases: Purchases = new Purchases(this);
  tracking: Tracking = new Tracking(this);
  connect: Connect = new Connect(this);
  accounts: Accounts = new Accounts(this);
  webhooks: Webhooks = new Webhooks(this);
}

CardNexusPublicAPI.Offers = Offers;
CardNexusPublicAPI.Account = Account;
CardNexusPublicAPI.Products = Products;
CardNexusPublicAPI.Feeds = Feeds;
CardNexusPublicAPI.Pricing = Pricing;
CardNexusPublicAPI.Optimizer = Optimizer;
CardNexusPublicAPI.Cart = Cart;
CardNexusPublicAPI.Lines = Lines;
CardNexusPublicAPI.BulkOperations = BulkOperations;
CardNexusPublicAPI.Tags = Tags;
CardNexusPublicAPI.Locations = Locations;
CardNexusPublicAPI.Listings = Listings;
CardNexusPublicAPI.Lists = Lists;
CardNexusPublicAPI.ListItems = ListItems;
CardNexusPublicAPI.Sales = Sales;
CardNexusPublicAPI.Purchases = Purchases;
CardNexusPublicAPI.Tracking = Tracking;
CardNexusPublicAPI.Connect = Connect;
CardNexusPublicAPI.Accounts = Accounts;
CardNexusPublicAPI.Webhooks = Webhooks;

export declare namespace CardNexusPublicAPI {
  export type RequestOptions = Opts.RequestOptions;
  export {
    Offers as Offers,
    type DateString as DateString,
    type CatalogID as CatalogID,
    type OfferListResponse as OfferListResponse,
    type OfferCreateResponse as OfferCreateResponse,
    type OfferRetrieveResponse as OfferRetrieveResponse,
    type OfferCounterResponse as OfferCounterResponse,
    type OfferAcceptResponse as OfferAcceptResponse,
    type OfferDeclineResponse as OfferDeclineResponse,
    type OfferCancelResponse as OfferCancelResponse,
    type OfferCreateToCartResponse as OfferCreateToCartResponse,
    type OfferListParams as OfferListParams,
    type OfferCreateParams as OfferCreateParams,
    type OfferCounterParams as OfferCounterParams,
    type OfferAcceptParams as OfferAcceptParams,
    type OfferDeclineParams as OfferDeclineParams,
    type OfferCancelParams as OfferCancelParams,
    type OfferCreateToCartParams as OfferCreateToCartParams,
  };

  export {
    Account as Account,
    type Money as Money,
    type AccountMeResponse as AccountMeResponse,
    type AccountBalanceResponse as AccountBalanceResponse,
  };

  export {
    Products as Products,
    type GameSummary as GameSummary,
    type ExpansionSummary as ExpansionSummary,
    type CardProduct as CardProduct,
    type SealedProduct as SealedProduct,
    type CardProductDetail as CardProductDetail,
    type SealedProductDetail as SealedProductDetail,
    type ProductListing as ProductListing,
    type EmbeddedGame as EmbeddedGame,
    type EmbeddedExpansion as EmbeddedExpansion,
    type ExternalIDs as ExternalIDs,
    type ListingSeller as ListingSeller,
    type ProductListGamesResponse as ProductListGamesResponse,
    type ProductListGameExpansionsResponse as ProductListGameExpansionsResponse,
    type ProductSearchResponse as ProductSearchResponse,
    type ProductRetrieveResponse as ProductRetrieveResponse,
    type ProductListListingsResponse as ProductListListingsResponse,
    type ProductResolveResponse as ProductResolveResponse,
    type ProductListGameExpansionsParams as ProductListGameExpansionsParams,
    type ProductSearchParams as ProductSearchParams,
    type ProductListListingsParams as ProductListListingsParams,
    type ProductResolveParams as ProductResolveParams,
  };

  export {
    Feeds as Feeds,
    type FeedRetrieveResponse as FeedRetrieveResponse,
    type FeedListCatalogResponse as FeedListCatalogResponse,
    type FeedListExpansionsResponse as FeedListExpansionsResponse,
    type FeedListPricesResponse as FeedListPricesResponse,
    type FeedListChangelogResponse as FeedListChangelogResponse,
    type FeedListChangelogParams as FeedListChangelogParams,
  };

  export {
    Pricing as Pricing,
    type FinishPriceBlocks as FinishPriceBlocks,
    type CardCondition as CardCondition,
    type PricingListProductPricesResponse as PricingListProductPricesResponse,
    type PricingListHistoryResponse as PricingListHistoryResponse,
    type PricingListSalesResponse as PricingListSalesResponse,
    type PricingListHistoryParams as PricingListHistoryParams,
    type PricingListSalesParams as PricingListSalesParams,
  };

  export { Optimizer as Optimizer };

  export { Cart as Cart, type CartClearParams as CartClearParams };

  export {
    Lines as Lines,
    type CustomID as CustomID,
    type Graded as Graded,
    type LineListResponse as LineListResponse,
    type LineCreateResponse as LineCreateResponse,
    type LineSearchResponse as LineSearchResponse,
    type LineRetrieveResponse as LineRetrieveResponse,
    type LineUpdateResponse as LineUpdateResponse,
    type LineDeleteResponse as LineDeleteResponse,
    type LineSetMediaResponse as LineSetMediaResponse,
    type LineListParams as LineListParams,
    type LineCreateParams as LineCreateParams,
    type LineSearchParams as LineSearchParams,
    type LineUpdateParams as LineUpdateParams,
    type LineDeleteParams as LineDeleteParams,
    type LineSetMediaParams as LineSetMediaParams,
  };

  export {
    BulkOperations as BulkOperations,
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

  export {
    Tags as Tags,
    type TagListResponse as TagListResponse,
    type TagCreateResponse as TagCreateResponse,
    type TagUpdateResponse as TagUpdateResponse,
    type TagCreateParams as TagCreateParams,
    type TagUpdateParams as TagUpdateParams,
    type TagDeleteParams as TagDeleteParams,
  };

  export {
    Locations as Locations,
    type LocationListResponse as LocationListResponse,
    type LocationCreateResponse as LocationCreateResponse,
    type LocationUpdateResponse as LocationUpdateResponse,
    type LocationCreateParams as LocationCreateParams,
    type LocationUpdateParams as LocationUpdateParams,
    type LocationDeleteParams as LocationDeleteParams,
  };

  export {
    Listings as Listings,
    type ListingListResponse as ListingListResponse,
    type ListingCreateResponse as ListingCreateResponse,
    type ListingUpdateResponse as ListingUpdateResponse,
    type ListingDeleteResponse as ListingDeleteResponse,
    type ListingListParams as ListingListParams,
    type ListingCreateParams as ListingCreateParams,
    type ListingUpdateParams as ListingUpdateParams,
    type ListingDeleteParams as ListingDeleteParams,
  };

  export {
    Lists as Lists,
    type ListListResponse as ListListResponse,
    type ListCreateResponse as ListCreateResponse,
    type ListRetrieveResponse as ListRetrieveResponse,
    type ListUpdateResponse as ListUpdateResponse,
    type ListDeleteResponse as ListDeleteResponse,
    type ListListParams as ListListParams,
    type ListCreateParams as ListCreateParams,
    type ListRetrieveParams as ListRetrieveParams,
    type ListUpdateParams as ListUpdateParams,
    type ListDeleteParams as ListDeleteParams,
  };

  export {
    ListItems as ListItems,
    type ListItemCreateResponse as ListItemCreateResponse,
    type ListItemDeleteResponse as ListItemDeleteResponse,
    type ListItemCreateParams as ListItemCreateParams,
    type ListItemDeleteParams as ListItemDeleteParams,
  };

  export {
    Sales as Sales,
    type Sale as Sale,
    type SaleDetail as SaleDetail,
    type OrderStatus as OrderStatus,
    type SellerFee as SellerFee,
    type SalePayout as SalePayout,
    type OrderParty as OrderParty,
    type OrderShippingAddress as OrderShippingAddress,
    type OrderMetadata as OrderMetadata,
    type OrderShipping as OrderShipping,
    type OrderCancellation as OrderCancellation,
    type OrderPartyReliability as OrderPartyReliability,
    type OrderTrackingEvent as OrderTrackingEvent,
    type SaleListResponse as SaleListResponse,
    type SaleListParams as SaleListParams,
    type SaleMarkShippedParams as SaleMarkShippedParams,
    type SaleCancelParams as SaleCancelParams,
    type SaleRefundParams as SaleRefundParams,
    type SaleSetMetadataParams as SaleSetMetadataParams,
  };

  export {
    Purchases as Purchases,
    type Purchase as Purchase,
    type PurchaseDetail as PurchaseDetail,
    type OrderLineItem as OrderLineItem,
    type PurchaseRefund as PurchaseRefund,
    type PurchaseListResponse as PurchaseListResponse,
    type PurchaseListParams as PurchaseListParams,
  };

  export {
    Tracking as Tracking,
    type TrackingPushEventsResponse as TrackingPushEventsResponse,
    type TrackingPushEventsParams as TrackingPushEventsParams,
  };

  export {
    Connect as Connect,
    type ConnectExchangeResponse as ConnectExchangeResponse,
    type ConnectExchangeParams as ConnectExchangeParams,
  };

  export {
    Accounts as Accounts,
    type AccountCreateResponse as AccountCreateResponse,
    type AccountCreateOnboardingLinkResponse as AccountCreateOnboardingLinkResponse,
    type AccountCreateParams as AccountCreateParams,
    type AccountCreateOnboardingLinkParams as AccountCreateOnboardingLinkParams,
  };

  export {
    Webhooks as Webhooks,
    type OfferCreatedWebhookEvent as OfferCreatedWebhookEvent,
    type OfferUpdatedWebhookEvent as OfferUpdatedWebhookEvent,
    type OrderCreatedWebhookEvent as OrderCreatedWebhookEvent,
    type OrderStatusChangedWebhookEvent as OrderStatusChangedWebhookEvent,
    type MessageReceivedWebhookEvent as MessageReceivedWebhookEvent,
    type BalanceUpdatedWebhookEvent as BalanceUpdatedWebhookEvent,
    type InventoryQuantityChangedWebhookEvent as InventoryQuantityChangedWebhookEvent,
    type InventoryImportCompletedWebhookEvent as InventoryImportCompletedWebhookEvent,
    type InventoryExportCompletedWebhookEvent as InventoryExportCompletedWebhookEvent,
    type OptimizerRunCompletedWebhookEvent as OptimizerRunCompletedWebhookEvent,
    type OptimizerRunFailedWebhookEvent as OptimizerRunFailedWebhookEvent,
    type ParsedWebhookEvent as ParsedWebhookEvent,
  };
}

const appendAuthCookies = (headers: Headers, cookies: Record<string, string>): void => {
  for (const [name, value] of Object.entries(cookies)) {
    if (cookieHeaderHas(headers.get('Cookie'), name)) continue;
    const cookie = encodeURIComponent(name) + '=' + encodeURIComponent(value);
    const existing = headers.get('Cookie');
    headers.set('Cookie', existing ? existing + '; ' + cookie : cookie);
  }
};

const cookieHeaderHas = (value: string | null, name: string): boolean => {
  if (!value) return false;
  const target = encodeURIComponent(name) + '=';
  return value.split(';').some((cookie) => cookie.trim().startsWith(target));
};

/** Client fields holding a secret, masked whenever the client is printed or serialized. */
const SECRET_CLIENT_FIELDS: readonly string[] = ['bearerAuth', 'webhookSecret'];

/**
 * One field of the client (or of its stored options) as a printed client shows it. Credentials are
 * masked outright; header bags go through the log redaction, which knows every header this SDK
 * authenticates with; a base URL loses any userinfo or query credential it carries, and a default
 * query its credential values.
 */
const redactClientField = (key: string, value: unknown): unknown => {
  if (value === null || value === undefined) return value;
  if (SECRET_CLIENT_FIELDS.includes(key)) return '***';
  if (key === 'baseURL' && typeof value === 'string') return redactUrl(value);
  if (key === 'defaultHeaders') {
    if (value instanceof Headers) return redactHeaders(value);
    if (typeof value !== 'object' || Array.isArray(value)) return '***';
    const redactValue = (name: string, field: unknown): unknown => {
      if (typeof field === 'string') return redactHeaders({ [name]: field })[name];
      if (Array.isArray(field)) return field.map((entry) => redactValue(name, entry));
      return field === null || field === undefined ? field : '***';
    };
    return Object.fromEntries(Object.entries(value).map(([name, field]) => [name, redactValue(name, field)]));
  }
  if (typeof value !== 'object') return value;
  if (key === 'defaultQuery' && !Array.isArray(value)) return redactQuery(value);
  if (key === 'fetchOptions') {
    const { headers: _headers, ...rest } = value as Record<string, unknown>;
    return _headers === undefined ? rest : { ...rest, headers: '***' };
  }
  if (key === '_options') {
    return Object.fromEntries(
      Object.entries(value).map(([name, field]) => [name, redactClientField(name, field)]),
    );
  }
  return value;
};

/** Statuses the client follows when they carry a `Location`; any other 3xx is the server's answer. */
const REDIRECT_STATUSES: readonly number[] = [301, 302, 303, 307, 308];

/** The most redirects one request follows, the same cap the platform `fetch` uses. */
const MAX_REDIRECTS = 20;

/**
 * Headers that carry a credential: the platform's own and every header this API's security schemes
 * place. A redirect that leaves the origin drops each of them, wherever it was set.
 */
const CREDENTIAL_HEADERS: readonly string[] = ['authorization', 'cookie', 'proxy-authorization'];

/** Query parameters this API's security schemes place, carried only to a same-origin redirect target. */
const CREDENTIAL_QUERY: readonly string[] = [];

/**
 * Credential headers a browser keeps on the origin itself: it drops `Authorization` from a
 * cross-origin redirect and never lets script set the other two.
 */
const BROWSER_GUARDED_HEADERS: readonly string[] = ['authorization', 'cookie', 'proxy-authorization'];

/**
 * Whether this runtime's fetch answers a manual redirect opaquely, hiding its target: a browser
 * page, or a dedicated, shared or service worker in one. A worker scope alone is not enough,
 * since edge runtimes model theirs on it while returning the real 3xx; a browser user agent is.
 */
const hidesRedirectTargets = (): boolean => {
  if (isRunningInBrowser()) return true;
  if (typeof (globalThis as { WorkerGlobalScope?: unknown }).WorkerGlobalScope === 'undefined') return false;
  const agent: unknown = (globalThis as any).navigator?.userAgent;
  return typeof agent === 'string' && agent.startsWith('Mozilla/');
};

/** Marks the error for a redirect the client refused to follow, which `makeRequest` does not retry. */
const REFUSED_REDIRECT = Symbol('refusedRedirect');

/** Marks `error` as a redirect refusal, which no retry layer repeats. */
const markRefusedRedirect = (error: Errors.APIConnectionError): Errors.APIConnectionError => {
  (error as { [REFUSED_REDIRECT]?: true })[REFUSED_REDIRECT] = true;
  return error;
};

/** A connection error for a redirect the client will not follow. */
const refuseRedirect = (message: string): Errors.APIConnectionError =>
  markRefusedRedirect(new Errors.APIConnectionError({ message }));

/** Whether `error` is a redirect refusal from {@link refuseRedirect}. */
const isRefusedRedirect = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (error as { [REFUSED_REDIRECT]?: true })[REFUSED_REDIRECT] === true;

/**
 * The abort signal a request is sent with, resolved the way `buildRequest` spreads it: a per-call
 * `fetchOptions.signal` wins, then the call's `signal`, then the client-wide `fetchOptions.signal`.
 */
const requestCallSignal = (
  clientFetchOptions: MergedRequestInit | undefined,
  options: FinalRequestOptions,
): FinalRequestOptions['signal'] => {
  const perCall = options.fetchOptions as { signal?: FinalRequestOptions['signal'] } | undefined;
  if (perCall && 'signal' in perCall) return perCall.signal;
  if (options.signal) return options.signal;
  return (clientFetchOptions as { signal?: FinalRequestOptions['signal'] } | undefined)?.signal;
};

/**
 * Reads a `Response` request body into a `Blob` under the call's timeout and signal, so a source
 * that stalls mid-body ends the call the way a stalled request would, rather than hanging before
 * the request is even sent.
 */
const readResponseBody = <B>(
  response: { blob(): Promise<B> },
  timeoutMillis: number | undefined,
  signal: FinalRequestOptions['signal'],
): Promise<B> =>
  new Promise((resolve, reject) => {
    // A non-positive or missing timeout means no deadline, as it does for the request itself.
    const timer =
      typeof timeoutMillis === 'number' && timeoutMillis > 0 && Number.isFinite(timeoutMillis)
        ? setTimeout(
            () => settle(() => reject(markRefusedRedirect(new Errors.APIConnectionTimeoutError()))),
            timeoutMillis,
          )
        : undefined;
    const settle = (finish: () => void) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      finish();
    };
    const onAbort = () => settle(() => reject(new Errors.APIUserAbortError()));
    if (signal?.aborted) return onAbort();
    signal?.addEventListener('abort', onAbort, { once: true });
    response.blob().then(
      (blob) => settle(() => resolve(blob)),
      (error: unknown) => settle(() => reject(error)),
    );
  });

/**
 * Whether a request body can be read only once: a stream, or an iterator `buildBody` streams. The
 * attempt that sends it drains it, so neither a redirect that repeats the request nor a retry can
 * send it again.
 */
const isOneShotBody = (body: unknown): boolean =>
  !!(
    ((globalThis as any).ReadableStream && body instanceof (globalThis as any).ReadableStream) ||
    (typeof body === 'object' &&
      body !== null &&
      (Symbol.asyncIterator in body ||
        (Symbol.iterator in body && 'next' in body && typeof body.next === 'function')))
  );
