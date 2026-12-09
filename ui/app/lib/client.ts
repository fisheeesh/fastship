/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

/** TagName */
export enum TagName {
  Express = "express",
  Standard = "standard",
  Fragile = "fragile",
  Heavy = "heavy",
  International = "international",
  Domestic = "domestic",
  TemperatureControlled = "temperature_controlled",
  Gift = "gift",
  Return = "return",
  Documents = "documents",
}

/** SortOrder */
export enum SortOrder {
  Asc = "asc",
  Desc = "desc",
}

/** ShipmentStatus */
export enum ShipmentStatus {
  Placed = "placed",
  InTransit = "in_transit",
  OutForDelivery = "out_for_delivery",
  Delivered = "delivered",
  Cancelled = "cancelled",
}

/** Body_login_delivery_partner */
export interface BodyLoginDeliveryPartner {
  /** Grant Type */
  grant_type?: string | null;
  /** Username */
  username: string;
  /**
   * Password
   * @format password
   */
  password: string;
  /**
   * Scope
   * @default ""
   */
  scope?: string;
  /** Client Id */
  client_id?: string | null;
  /**
   * Client Secret
   * @format password
   */
  client_secret?: string | null;
}

/** Body_login_seller */
export interface BodyLoginSeller {
  /** Grant Type */
  grant_type?: string | null;
  /** Username */
  username: string;
  /**
   * Password
   * @format password
   */
  password: string;
  /**
   * Scope
   * @default ""
   */
  scope?: string;
  /** Client Id */
  client_id?: string | null;
  /**
   * Client Secret
   * @format password
   */
  client_secret?: string | null;
}

/** Body_submit_review */
export interface BodySubmitReview {
  /**
   * Rating
   * @min 1
   * @max 5
   */
  rating: number;
  /** Comment */
  comment?: string | null;
}

/** ContactRequest */
export interface ContactRequest {
  /**
   * First Name
   * @minLength 1
   * @maxLength 60
   */
  first_name: string;
  /**
   * Last Name
   * @maxLength 60
   * @default ""
   */
  last_name?: string;
  /**
   * Email
   * @format email
   */
  email: string;
  /**
   * Phone
   * @maxLength 20
   * @default ""
   */
  phone?: string;
  /**
   * Message
   * @minLength 10
   * @maxLength 2000
   */
  message: string;
}

/** DeliveryPartnerCreate */
export interface DeliveryPartnerCreate {
  /**
   * Name
   * @minLength 1
   * @maxLength 60
   */
  name: string;
  /**
   * Email
   * @format email
   */
  email: string;
  /**
   * Servicable Zip Codes
   * @minItems 1
   */
  servicable_zip_codes: number[];
  /**
   * Max Handling Capacity
   * @min 1
   * @max 1000
   */
  max_handling_capacity: number;
  /**
   * Password
   * @minLength 8
   * @maxLength 72
   */
  password: string;
}

/** DeliveryPartnerRead */
export interface DeliveryPartnerRead {
  /**
   * Name
   * @minLength 1
   * @maxLength 60
   */
  name: string;
  /**
   * Email
   * @format email
   */
  email: string;
  /**
   * Servicable Zip Codes
   * @minItems 1
   */
  servicable_zip_codes: number[];
  /**
   * Max Handling Capacity
   * @min 1
   * @max 1000
   */
  max_handling_capacity: number;
}

/** DeliveryPartnerUpdate */
export interface DeliveryPartnerUpdate {
  /** Name */
  name?: string | null;
  /** Servicable Zip Codes */
  servicable_zip_codes?: number[] | null;
  /** Max Handling Capacity */
  max_handling_capacity?: number | null;
}

/** ForgotPasswordRequest */
export interface ForgotPasswordRequest {
  /**
   * Email
   * @format email
   */
  email: string;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** Message */
export interface Message {
  /** Detail */
  detail: string;
}

/** SellerCreate */
export interface SellerCreate {
  /**
   * Name
   * @minLength 1
   * @maxLength 60
   */
  name: string;
  /**
   * Email
   * @format email
   */
  email: string;
  /**
   * Address
   * @minLength 1
   * @maxLength 120
   */
  address: string;
  /**
   * Zip Code
   * @min 1
   * @max 999999
   */
  zip_code: number;
  /**
   * Password
   * @minLength 8
   * @maxLength 72
   */
  password: string;
}

/** SellerRead */
export interface SellerRead {
  /**
   * Name
   * @minLength 1
   * @maxLength 60
   */
  name: string;
  /**
   * Email
   * @format email
   */
  email: string;
  /**
   * Address
   * @minLength 1
   * @maxLength 120
   */
  address: string;
  /**
   * Zip Code
   * @min 1
   * @max 999999
   */
  zip_code: number;
}

/** SellerUpdate */
export interface SellerUpdate {
  /** Name */
  name?: string | null;
  /** Address */
  address?: string | null;
  /** Zip Code */
  zip_code?: number | null;
}

/** ShipmentCreate */
export interface ShipmentCreate {
  /**
   * Content
   * @minLength 1
   * @maxLength 30
   */
  content: string;
  /**
   * Weight
   * @min 1
   * @max 25
   */
  weight: number;
  /**
   * Destination
   * @min 1
   * @max 999999
   */
  destination: number;
  /**
   * Client Contact Email
   * @format email
   */
  client_contact_email: string;
  /** Client Contact Phone */
  client_contact_phone?: string | null;
}

/** ShipmentEventRead */
export interface ShipmentEventRead {
  /**
   * Id
   * @format uuid
   */
  id: string;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** Location */
  location: number;
  status: ShipmentStatus;
  /** Description */
  description?: string | null;
}

/** ShipmentPage */
export interface ShipmentPage {
  /** Items */
  items: ShipmentRead[];
  /** Total */
  total: number;
  /** Page */
  page: number;
  /** Page Size */
  page_size: number;
  /** Total Pages */
  total_pages: number;
}

/** ShipmentRead */
export interface ShipmentRead {
  /**
   * Content
   * @minLength 1
   * @maxLength 30
   */
  content: string;
  /**
   * Weight
   * @min 1
   * @max 25
   */
  weight: number;
  /**
   * Destination
   * @min 1
   * @max 999999
   */
  destination: number;
  /**
   * Id
   * @format uuid
   */
  id: string;
  status: ShipmentStatus | null;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** Estimated Delivery */
  estimated_delivery: string | null;
  /** Timeline */
  timeline: ShipmentEventRead[];
  /** Tags */
  tags: TagRead[];
}

/** ShipmentStats */
export interface ShipmentStats {
  /** Total */
  total: number;
  /** Placed */
  placed: number;
  /** In Transit */
  in_transit: number;
  /** Out For Delivery */
  out_for_delivery: number;
  /** Delivered */
  delivered: number;
  /** Cancelled */
  cancelled: number;
}

/** ShipmentUpdate */
export interface ShipmentUpdate {
  /** Location */
  location?: number | null;
  /** Description */
  description?: string | null;
  /** Verification Code */
  verification_code?: string | null;
  status?: ShipmentStatus | null;
  /** Estimated Delivery */
  estimated_delivery?: string | null;
}

/** TagRead */
export interface TagRead {
  name: TagName;
  /** Instruction */
  instruction: string;
}

/** TokenData */
export interface TokenData {
  /** Access Token */
  access_token: string;
  /** Token Type */
  token_type: string;
}

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
  /** Input */
  input?: any;
  /** Context */
  ctx?: object;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title FastShip
 * @version 1.0.0
 *
 *
 * Delivery management API for sellers and delivery partners.
 *
 * ### Seller
 * - Create shipments, a delivery partner is assigned automatically
 * - Track, cancel and tag shipments, share tracking links with customers
 *
 * ### Delivery partner
 * - See assigned shipments and update their status (QR scan friendly)
 * - Deliver with a one-time code the customer receives by SMS or email
 *
 * ### Customer
 * - Email updates at every step, a public tracking page and a review link
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  shipment = {
    /**
     * No description
     *
     * @tags Shipment
     * @name GetShipment
     * @summary Get Shipment
     * @request GET:/shipment/
     */
    getShipment: (
      query: {
        /**
         * Id
         * @format uuid
         */
        id: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentRead, HTTPValidationError>({
        path: `/shipment/`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Create a new shipment
     *
     * @tags Shipment
     * @name CreateShipment
     * @summary Create Shipment
     * @request POST:/shipment/
     * @secure
     */
    createShipment: (data: ShipmentCreate, params: RequestParams = {}) =>
      this.request<ShipmentRead, void | HTTPValidationError>({
        path: `/shipment/`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name UpdateShipment
     * @summary Update Shipment
     * @request PATCH:/shipment/
     * @secure
     */
    updateShipment: (
      query: {
        /**
         * Id
         * @format uuid
         */
        id: string;
      },
      data: ShipmentUpdate,
      params: RequestParams = {},
    ) =>
      this.request<ShipmentRead, void | HTTPValidationError>({
        path: `/shipment/`,
        method: "PATCH",
        query: query,
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name DeleteShipment
     * @summary Delete Shipment
     * @request DELETE:/shipment/
     * @secure
     */
    deleteShipment: (
      query: {
        /**
         * Id
         * @format uuid
         */
        id: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<void, HTTPValidationError>({
        path: `/shipment/`,
        method: "DELETE",
        query: query,
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name GetShipmentByTrackingId
     * @summary Get Shipment By Tracking Id
     * @request GET:/shipment/tracking/{tracking_id}
     */
    getShipmentByTrackingId: (trackingId: string, params: RequestParams = {}) =>
      this.request<ShipmentRead, HTTPValidationError>({
        path: `/shipment/tracking/${trackingId}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name CancelShipment
     * @summary Cancel Shipment
     * @request POST:/shipment/cancel
     * @secure
     */
    cancelShipment: (
      query: {
        /**
         * Id
         * @format uuid
         */
        id: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentRead, HTTPValidationError>({
        path: `/shipment/cancel`,
        method: "POST",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name SubmitReview
     * @summary Submit Review
     * @request POST:/shipment/review
     */
    submitReview: (
      query: {
        /** Token */
        token: string;
      },
      data: BodySubmitReview,
      params: RequestParams = {},
    ) =>
      this.request<Message, HTTPValidationError>({
        path: `/shipment/review`,
        method: "POST",
        query: query,
        body: data,
        type: ContentType.UrlEncoded,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name AddTagToShipment
     * @summary Add Tag To Shipment
     * @request POST:/shipment/tag
     * @secure
     */
    addTagToShipment: (
      query: {
        /**
         * Id
         * @format uuid
         */
        id: string;
        tag_name: TagName;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentRead, HTTPValidationError>({
        path: `/shipment/tag`,
        method: "POST",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name RemoveTagFromShipment
     * @summary Remove Tag From Shipment
     * @request DELETE:/shipment/tag
     * @secure
     */
    removeTagFromShipment: (
      query: {
        /**
         * Id
         * @format uuid
         */
        id: string;
        tag_name: TagName;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentRead, HTTPValidationError>({
        path: `/shipment/tag`,
        method: "DELETE",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Shipment
     * @name GetShipmentsWithTag
     * @summary Get Shipments With Tag
     * @request GET:/shipment/tagged
     * @secure
     */
    getShipmentsWithTag: (
      query: {
        tag_name: TagName;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentRead[], HTTPValidationError>({
        path: `/shipment/tagged`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),
  };
  seller = {
    /**
     * No description
     *
     * @tags Seller
     * @name RegisterSeller
     * @summary Register Seller
     * @request POST:/seller/signup
     */
    registerSeller: (data: SellerCreate, params: RequestParams = {}) =>
      this.request<SellerRead, HTTPValidationError>({
        path: `/seller/signup`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name LoginSeller
     * @summary Login Seller
     * @request POST:/seller/login
     */
    loginSeller: (data: BodyLoginSeller, params: RequestParams = {}) =>
      this.request<TokenData, HTTPValidationError>({
        path: `/seller/login`,
        method: "POST",
        body: data,
        type: ContentType.UrlEncoded,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name GetSellerProfile
     * @summary Get Seller Profile
     * @request GET:/seller/me
     * @secure
     */
    getSellerProfile: (params: RequestParams = {}) =>
      this.request<SellerRead, any>({
        path: `/seller/me`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name UpdateSellerProfile
     * @summary Update Seller Profile
     * @request PATCH:/seller/me
     * @secure
     */
    updateSellerProfile: (data: SellerUpdate, params: RequestParams = {}) =>
      this.request<SellerRead, HTTPValidationError>({
        path: `/seller/me`,
        method: "PATCH",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name LogoutSeller
     * @summary Logout Seller
     * @request POST:/seller/logout
     * @secure
     */
    logoutSeller: (params: RequestParams = {}) =>
      this.request<Message, any>({
        path: `/seller/logout`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name ForgotSellerPassword
     * @summary Forgot Seller Password
     * @request POST:/seller/forgot-password
     */
    forgotSellerPassword: (
      data: ForgotPasswordRequest,
      params: RequestParams = {},
    ) =>
      this.request<Message, HTTPValidationError>({
        path: `/seller/forgot-password`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name GetSellerShipments
     * @summary Get Seller Shipments
     * @request GET:/seller/shipments
     * @secure
     */
    getSellerShipments: (
      query?: {
        /**
         * Page
         * @min 1
         * @default 1
         */
        page?: number;
        /**
         * Page Size
         * @min 1
         * @max 100
         * @default 10
         */
        page_size?: number;
        /** @default "desc" */
        order?: SortOrder;
        /** Status */
        status?: ShipmentStatus | null;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentPage, HTTPValidationError>({
        path: `/seller/shipments`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Seller
     * @name GetSellerShipmentStats
     * @summary Get Seller Shipment Stats
     * @request GET:/seller/shipments/stats
     * @secure
     */
    getSellerShipmentStats: (params: RequestParams = {}) =>
      this.request<ShipmentStats, any>({
        path: `/seller/shipments/stats`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),
  };
  partner = {
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name RegisterDeliveryPartner
     * @summary Register Delivery Partner
     * @request POST:/partner/signup
     */
    registerDeliveryPartner: (
      data: DeliveryPartnerCreate,
      params: RequestParams = {},
    ) =>
      this.request<DeliveryPartnerRead, HTTPValidationError>({
        path: `/partner/signup`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name LoginDeliveryPartner
     * @summary Login Delivery Partner
     * @request POST:/partner/login
     */
    loginDeliveryPartner: (
      data: BodyLoginDeliveryPartner,
      params: RequestParams = {},
    ) =>
      this.request<TokenData, HTTPValidationError>({
        path: `/partner/login`,
        method: "POST",
        body: data,
        type: ContentType.UrlEncoded,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name GetPartnerProfile
     * @summary Get Partner Profile
     * @request GET:/partner/me
     * @secure
     */
    getPartnerProfile: (params: RequestParams = {}) =>
      this.request<DeliveryPartnerRead, any>({
        path: `/partner/me`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name UpdatePartnerProfile
     * @summary Update Partner Profile
     * @request PATCH:/partner/me
     * @secure
     */
    updatePartnerProfile: (
      data: DeliveryPartnerUpdate,
      params: RequestParams = {},
    ) =>
      this.request<DeliveryPartnerRead, HTTPValidationError>({
        path: `/partner/me`,
        method: "PATCH",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name LogoutDeliveryPartner
     * @summary Logout Delivery Partner
     * @request POST:/partner/logout
     * @secure
     */
    logoutDeliveryPartner: (params: RequestParams = {}) =>
      this.request<Message, any>({
        path: `/partner/logout`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name ForgotPartnerPassword
     * @summary Forgot Partner Password
     * @request POST:/partner/forgot-password
     */
    forgotPartnerPassword: (
      data: ForgotPasswordRequest,
      params: RequestParams = {},
    ) =>
      this.request<Message, HTTPValidationError>({
        path: `/partner/forgot-password`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name GetPartnerShipments
     * @summary Get Partner Shipments
     * @request GET:/partner/shipments
     * @secure
     */
    getPartnerShipments: (
      query?: {
        /**
         * Page
         * @min 1
         * @default 1
         */
        page?: number;
        /**
         * Page Size
         * @min 1
         * @max 100
         * @default 10
         */
        page_size?: number;
        /** @default "desc" */
        order?: SortOrder;
        /** Status */
        status?: ShipmentStatus | null;
      },
      params: RequestParams = {},
    ) =>
      this.request<ShipmentPage, HTTPValidationError>({
        path: `/partner/shipments`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Delivery Partner
     * @name GetPartnerShipmentStats
     * @summary Get Partner Shipment Stats
     * @request GET:/partner/shipments/stats
     * @secure
     */
    getPartnerShipmentStats: (params: RequestParams = {}) =>
      this.request<ShipmentStats, any>({
        path: `/partner/shipments/stats`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),
  };
  contact = {
    /**
     * No description
     *
     * @tags General
     * @name SendContactMessage
     * @summary Send Contact Message
     * @request POST:/contact
     */
    sendContactMessage: (data: ContactRequest, params: RequestParams = {}) =>
      this.request<Message, HTTPValidationError>({
        path: `/contact`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
