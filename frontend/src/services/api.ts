import type { ApiResponse, RequestOptions } from "../types/api.types";

const BACKEND = `http://${window.location.hostname}:8000/api`;

export class Api {
	readonly baseUrl: string;
	readonly defaultHeaders: Record<string, string>;

	constructor(baseUrl = '', opts?: { headers?: Record<string, string> }) {
		this.baseUrl = baseUrl.replace(/\/$/, ''); // remove trailing slash
		this.defaultHeaders = opts?.headers ?? {};
	}

	protected buildUrl(path: string, params?: Record<string, any>) {
		const trimmed = path.startsWith('/') ? path : `/${path}`;
		const url = `${BACKEND}${this.baseUrl}${trimmed}`;
		if (!params) return url;

		const usp: string[] = [];
		for (const [k, v] of Object.entries(params)) {
			if (v === undefined || v === null) continue;
			
			if (Array.isArray(v))
				for (const item of v) usp.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(item))}`);
			else
				usp.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
		}
		return usp.length ? `${url}?${usp.join('&')}` : url;
	}

	protected async handleResponse<T>(res: Response): Promise<ApiResponse<T>> {
		const contentType = res.headers.get('content-type') ?? '';
		// 204 No Content
		if (res.status === 204)
			return { ok: true, status: 204, data: null as unknown as T, headers: res.headers };

		try {

			if (contentType.includes('application/json')) {
				const json = await res.json();
				
				if (res.ok)
					return { ok: true, status: res.status, data: json as T, headers: res.headers };
				
				return { ok: false, status: res.status, error: json?.detail ?? json?.message ?? JSON.stringify(json), data: json };
			}

			const text = await res.text();
			
			if (res.ok)
				return { ok: true, status: res.status, data: (text as unknown) as T, headers: res.headers };
			
			return { ok: false, status: res.status, error: text || res.statusText, data: text };
			
		} catch (err: any) {
			return { ok: false, status: res.status, error: err?.message ?? String(err) };
		}
	}

	// Generic request helper
	async request<T>(method: string, path: string, opts?: RequestOptions): Promise<ApiResponse<T>> {
		const url = this.buildUrl(path, opts?.params);
		const headers: Record<string, string> = { Accept: 'application/json', ...this.defaultHeaders, ...(opts?.headers ?? {}) };

		let body: BodyInit | undefined = undefined;

		if (opts?.body !== undefined && opts?.body !== null) {

			if (opts.body instanceof FormData || opts.body instanceof URLSearchParams || opts.body instanceof Blob) {
				body = opts.body as BodyInit;
			} else {
				headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
				body = JSON.stringify(opts.body);
			}

		}

		try {
			const res = await fetch(url, { method, headers, body, signal: opts?.signal });
			return await this.handleResponse<T>(res);
		} catch (err: any) {
			// Network or abort
			if (err?.name === 'AbortError') return { ok: false, error: 'Request aborted' };
			return { ok: false, error: err?.message ?? String(err) };
		}
	}

	get<T>(path: string, opts?: Omit<RequestOptions, 'body'>) {
		return this.request<T>('GET', path, opts);
	}

	post<T>(path: string, opts?: Omit<RequestOptions, 'params'>) {
		return this.request<T>('POST', path, opts as RequestOptions);
	}

	put<T>(path: string, opts?: Omit<RequestOptions, 'params'>) {
		return this.request<T>('PUT', path, opts as RequestOptions);
	}

	patch<T>(path: string, opts?: Omit<RequestOptions, 'params'>) {
		return this.request<T>('PATCH', path, opts as RequestOptions);
	}

	delete<T>(path: string, opts?: Omit<RequestOptions, 'body'>) {
		return this.request<T>('DELETE', path, opts as RequestOptions);
	}
}
