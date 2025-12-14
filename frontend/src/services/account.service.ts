import type { ApiResponse } from "../types/api.types";
import type { Trade } from "../types/trade.types";
import { Api } from "./api";

class AccountService extends Api {
	constructor(baseUrl='/accounts') {
		super(baseUrl)
	}

	getAccounts() { return this.get<string[]>('') }
}

export const accountService = new AccountService();