import crypto from "crypto";

import { API_URL } from "@/config";

class HttpError extends Error {
  errorCode?: string;

  constructor(message: string, errorCode?: string) {
    super(message);
    this.errorCode = errorCode;
  }
}

/**
 * Additional options for the request.
 */
export type HttpRequestOptions = {
  /** Additional headers you can add to the request */
  additionalHeaders?: Record<string, string | null | undefined>;

  /** Query parameters for the request. */
  queryParameters?: Record<string, any>;

  /** If you don't want to use the base URL */
  useBaseUrl?: boolean;

  /** Credentials for the request */
  credentials?: RequestCredentials;
};

class ApiClient {
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  constructor() {
    this.baseUrl = API_URL;
    this.headers = {
      "Content-Type": "application/json",
    };
  }

  getSessionId() {
    if (typeof localStorage !== "undefined") {
      if (localStorage.getItem("sessionId")) {
        return localStorage.getItem("sessionId");
      }

      const sessionId = crypto.randomBytes(6).toString("hex"); 

      localStorage.setItem("sessionId", sessionId);
      return sessionId;
    }

    return;
  }

  buildParams(queryParams: Record<string, any>) {
    const params = new URLSearchParams()

    Object.entries(queryParams).forEach(([key, value]) => {
        if (Array.isArray(value)) {
            params.append(key, value.join(','))
            value.forEach(value => params.append(key, value.toString()))
        } else {
            params.append(key, value.toString())
        }
    });

    return params.toString()
}

  /**
   * Makes a GET request using the base API URL.
   *
   * @param endpoint endpoint to hit (@example "/test")
   * @param options see {@link HttpRequestOptions}
   */
  public async get(
    endpoint: string = "",
    {
      additionalHeaders = {},
      queryParameters,
      useBaseUrl = true,
      credentials,
    }: HttpRequestOptions = {}
  ) {
    try {
      let apiEndpoint = `${this.baseUrl}${endpoint}`;

      if (!useBaseUrl) {
        apiEndpoint = endpoint;
      }

      if (queryParameters) {
        // eslint-disable-next-line no-restricted-syntax
        for (const [key, value] of Object.entries(queryParameters)) {
          if (value === undefined) {
            // eslint-disable-next-line no-param-reassign
            delete queryParameters[key];
          }
        }
        const queryParams = new URLSearchParams(queryParameters);
        apiEndpoint = `${apiEndpoint}?${queryParams}`;
      }
      const result = await fetch(apiEndpoint, {
        method: "GET",
        credentials: credentials,
        headers: {
          ...this.headers,
          ...additionalHeaders
        } as HeadersInit,
      });
      if (!result.ok) {
        const resultsJson = await result.json();
        return this.handleHttpError(result, resultsJson);
      }
      const resultsJson = await result.json();
      return resultsJson;
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw new Error("There was an error with making the request.");
    }
  }

  public async put(
    endpoint: string = "",
    {
      additionalHeaders = {},
      queryParameters,
      body,
      useBaseUrl = true,
    }: HttpRequestOptions & { body?: {} } = {}
  ) {
    try {
      let apiEndpoint = `${this.baseUrl}${endpoint}`;

      if (!useBaseUrl) {
        apiEndpoint = endpoint;
      }

      if (queryParameters) {
        // eslint-disable-next-line no-restricted-syntax
        for (const [key, value] of Object.entries(queryParameters)) {
          if (value === undefined) {
            // eslint-disable-next-line no-param-reassign
            delete queryParameters[key];
          }
        }
        const queryParams = new URLSearchParams(queryParameters);
        apiEndpoint = `${apiEndpoint}?${queryParams}`;
      }

      const result = await fetch(apiEndpoint, {
        method: "PUT",
        headers: {
          ...this.headers,
          ...additionalHeaders
        } as HeadersInit,
        body: JSON.stringify(body),
      });
      if (!result.ok) {
        const resultsJson = await result.json();
        return this.handleHttpError(result, resultsJson);
      }
      return result.ok;
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw new Error("There was an error with making the request.");
    }
  }

  public async delete(
    endpoint: string = "",
    {
      additionalHeaders = {},
      queryParameters,
      useBaseUrl = true,
    }: HttpRequestOptions & { body?: {} } = {}
  ) {
    try {
      let apiEndpoint = `${this.baseUrl}${endpoint}`;

      if (!useBaseUrl) {
        apiEndpoint = endpoint;
      }

      if (queryParameters) {
        // eslint-disable-next-line no-restricted-syntax
        for (const [key, value] of Object.entries(queryParameters)) {
          if (value === undefined) {
            // eslint-disable-next-line no-param-reassign
            delete queryParameters[key];
          }
        }
        const queryParams = new URLSearchParams(queryParameters);
        apiEndpoint = `${apiEndpoint}?${queryParams}`;
      }

      const result = await fetch(apiEndpoint, {
        method: "DELETE",
        headers: {
          ...this.headers,
          ...additionalHeaders
        } as HeadersInit,
      });
      if (!result.ok) {
        const resultsJson = await result.json();
        return this.handleHttpError(result, resultsJson);
      }
      return result.ok;
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw new Error("There was an error with making the request.");
    }
  }

  public async post(
    endpoint: string = "",
    {
      additionalHeaders = {},
      queryParameters,
      body,
      useBaseUrl = true,
    }: HttpRequestOptions & { body?: {} } = {}
  ) {
    try {
      let apiEndpoint = `${this.baseUrl}${endpoint}`;

      if (!useBaseUrl) {
        apiEndpoint = endpoint;
      }

      if (queryParameters) {
        const queryParams = new URLSearchParams(queryParameters);
        apiEndpoint = `${apiEndpoint}?${queryParams}`;
      }

      const result = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          ...this.headers,
          ...additionalHeaders
        } as HeadersInit,
        body: JSON.stringify(body),
      });
      if (!result.ok) {
        const resultsJson = await result.json();
        return this.handleHttpError(result, resultsJson);
      }
      const resultsJson = await result.json();
      return resultsJson;
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw new Error("An error occurred, please try again later.");
    }
  }

  // eslint-disable-next-line class-methods-use-this
  private handleHttpError(result: Response, body: { message?: string, errorCode?: string }) {
    switch (result.status) {
      case 400:
        throw new HttpError(
          body?.message ?? "Invalid request. Please check your input",
          body?.errorCode
        );
      case 401:
        throw new HttpError(
          body?.message ?? "Authentication required. Please log in.",
          body?.errorCode
        );
      case 403:
        throw new HttpError(
          body?.message ?? "Access denied. You do not have permission.",
          body?.errorCode
        );
      case 500:
        throw new HttpError(
          body?.message ?? "Something went wrong on our end, please try again",
          body?.errorCode
        );
      default:
        throw new HttpError(
          "There was an error, please try again.",
          body?.errorCode
        );
    }
  }
}

export const apiClient = new ApiClient();
