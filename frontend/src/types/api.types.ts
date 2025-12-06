export type SuccessResponse<T> = {
	ok: true;
	status: number;
	data: T;
	headers: Headers;
};


export type ErrorResponse = {
	ok: false;
	status?: number; // may be undefined for network errors
	error: string;
	data?: any; // optional parsed body (for backend error details)
};


export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export type RequestOptions = {
	params?: Record<string, any>;
	body?: any;
	headers?: Record<string, string>;
	signal?: AbortSignal;
};

