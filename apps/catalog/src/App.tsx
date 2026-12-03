import "./app.css";
import type { RemoteAppProps } from "@repo/auth";
import { useMemo } from "react";
import { Route, Routes } from "react-router";
import { ProductDetail, ProductList, StockOverview } from "./features/products/index.ts";
import { SupplyDemandOverview } from "./features/supply-demand/index.ts";
import { AuthContext } from "./shared/auth.ts";

/**
 * Exposed as `catalog/App`. Routes are relative so it works under any mount path (e.g. /catalog/*).
 * The host passes the signed-in user; pages read it with `useAuth()`.
 */
export default function App({ user, getAccessToken }: RemoteAppProps) {
  const auth = useMemo(() => ({ user, getAccessToken }), [user, getAccessToken]);

  return (
    <AuthContext value={auth}>
      <Routes>
        <Route index element={<ProductList />} />
        <Route path="stock" element={<StockOverview />} />
        <Route path="supply-demand" element={<SupplyDemandOverview />} />
        <Route path=":productId" element={<ProductDetail />} />
      </Routes>
    </AuthContext>
  );
}
