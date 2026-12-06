import { createConfiguration } from "./configuration.ts";
import { createCsrfMiddleware, csrfQueryOptions } from "./csrf.ts";
import {
  AuthApi,
  BankAccountsApi,
  CategoriesApi,
  ExpensesApi,
  HealthApi,
} from "./generated/index.ts";
import { queryClient } from "./query-client.ts";

const configuration = createConfiguration([
  createCsrfMiddleware(() => queryClient.fetchQuery(csrfQueryOptions)),
]);

export const authApi = new AuthApi(configuration);
export const healthApi = new HealthApi(configuration);
export const bankAccountsApi = new BankAccountsApi(configuration);
export const categoriesApi = new CategoriesApi(configuration);
export const expensesApi = new ExpensesApi(configuration);
