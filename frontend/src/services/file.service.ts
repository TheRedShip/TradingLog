import type { ApiResponse } from "../types/api.types";
import { Api } from "./api";

type FileCreated = {
	filename: string;
	path: string;
}

class FileService extends Api {
	constructor(baseUrl='/files') {
		super(baseUrl)
	}

	create(form: FormData): Promise<ApiResponse<FileCreated>> { return this.post<FileCreated>('', {body: form}) }
}

export const fileService = new FileService();