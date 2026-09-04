/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accounts from "../accounts.js";
import type * as documentScan from "../documentScan.js";
import type * as foodData from "../foodData.js";
import type * as foodImageGen from "../foodImageGen.js";
import type * as foodImages from "../foodImages.js";
import type * as health from "../health.js";
import type * as lib_fdc from "../lib/fdc.js";
import type * as lib_gemini from "../lib/gemini.js";
import type * as mealScan from "../mealScan.js";
import type * as scanning from "../scanning.js";
import type * as supportInvites from "../supportInvites.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accounts: typeof accounts;
  documentScan: typeof documentScan;
  foodData: typeof foodData;
  foodImageGen: typeof foodImageGen;
  foodImages: typeof foodImages;
  health: typeof health;
  "lib/fdc": typeof lib_fdc;
  "lib/gemini": typeof lib_gemini;
  mealScan: typeof mealScan;
  scanning: typeof scanning;
  supportInvites: typeof supportInvites;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
