import { useState, useEffect } from "react";

let cachedAMap: unknown = null;
let loadPromise: Promise<unknown> | null = null;

export function useAMap() {
  const [AMap, setAMap] = useState<unknown>(cachedAMap);
  const [loading, setLoading] = useState(!cachedAMap);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedAMap) {
      setAMap(cachedAMap);
      setLoading(false);
      return;
    }

    const key = import.meta.env.VITE_AMAP_WEB_KEY;
    if (!key || key === "your-amap-web-jsapi-key") {
      setError("请配置高德地图 Web JS API Key (.env 中的 VITE_AMAP_WEB_KEY)");
      setLoading(false);
      return;
    }

    if (!loadPromise) {
      loadPromise = import("@amap/amap-jsapi-loader")
        .then((mod) => mod.default)
        .then((AMapLoader) =>
          AMapLoader.load({ key, version: "2.0" })
        )
        .then((amap) => {
          cachedAMap = amap;
          return amap;
        });
    }

    loadPromise
      .then((amap) => {
        setAMap(amap);
        setLoading(false);
      })
      .catch((err) => {
        console.error("AMap load error:", err);
        setError("地图加载失败，请检查网络连接");
        setLoading(false);
      });
  }, []);

  return { AMap, loading, error };
}
